#!/usr/bin/env node
/**
 * Per-folder GitHub account setup and commit helper.
 *
 * - Stores the identity in the repository-local Git config (never global).
 * - Uses one SSH alias/key per GitHub account, so several accounts can coexist.
 * - Commits with a title and an optional description, and can push on demand.
 *
 * Zero dependencies. Run `node scripts/git-account.mjs help` for usage.
 */

import { spawnSync } from 'node:child_process';
import {
  chmodSync,
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { createInterface } from 'node:readline/promises';
import process from 'node:process';

const VERSION = '1.0.0';
const CWD = process.cwd();
const IS_WIN = process.platform === 'win32';
const EOL = IS_WIN ? '\r\n' : '\n';
const IS_TTY = Boolean(process.stdin.isTTY && process.stdout.isTTY);
const USE_COLOR = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;

class CliError extends Error {}

function paint(code, value) {
  return USE_COLOR ? `\x1b[${code}m${value}\x1b[0m` : value;
}

const ui = {
  ok(message) {
    console.log(`${paint('32', 'OK')} ${message}`);
  },
  info(message) {
    console.log(`${paint('36', 'info')} ${message}`);
  },
  warn(message) {
    console.log(`${paint('33', 'warning')} ${message}`);
  },
  error(message) {
    console.error(`${paint('31', 'ERROR')} ${message}`);
  },
  step(message) {
    console.log(`\n${paint('1', message)}`);
  },
};

function die(message) {
  throw new CliError(message);
}

let readlineInterface = null;

function getReadline() {
  if (!readlineInterface) {
    readlineInterface = createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }
  return readlineInterface;
}

function closeReadline() {
  if (readlineInterface) {
    readlineInterface.close();
    readlineInterface = null;
  }
}

async function ask(question, options = {}) {
  const defaultValue = options.defaultValue ?? '';
  const allowEmpty = options.allowEmpty ?? false;
  if (!IS_TTY) {
    if (defaultValue) return defaultValue;
    if (allowEmpty) return '';
    die(`Interactive mode unavailable. Provide the value as an argument (${question}).`);
  }
  for (;;) {
    const label = defaultValue ? `${question} [${defaultValue}]` : question;
    const answer = (await getReadline().question(`${label}: `)).trim();
    if (answer) return answer;
    if (defaultValue) return defaultValue;
    if (allowEmpty) return '';
    ui.warn('This value is required.');
  }
}

async function confirm(question, options = {}) {
  const defaultValue = options.defaultValue ?? true;
  if (options.yes) return true;
  if (!IS_TTY) return defaultValue;
  const hint = defaultValue ? 'Y/n' : 'y/N';
  const answer = (await getReadline().question(`${question} (${hint}) `))
    .trim()
    .toLowerCase();
  if (!answer) return defaultValue;
  return ['y', 'yes'].includes(answer);
}

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: options.cwd ?? CWD,
    encoding: 'utf8',
    input: options.input,
    stdio: options.inherit ? 'inherit' : ['ignore', 'pipe', 'pipe'],
    timeout: options.timeout,
    env: { ...process.env, ...options.env },
    windowsHide: true,
  });
  return result;
}

function git(args, options = {}) {
  const result = run('git', args, options);
  if (options.allowFailure) return result;
  if (result.error) {
    die(`Unable to run Git: ${result.error.message}`);
  }
  if (result.status !== 0) {
    const details = `${result.stderr ?? ''}${result.stdout ?? ''}`.trim();
    die(`The command "git ${args.join(' ')}" failed${details ? `:\n${details}` : '.'}`);
  }
  return result;
}

function gitOut(args, options = {}) {
  return (git(args, options).stdout ?? '').trim();
}

function isRepo() {
  const result = run('git', ['rev-parse', '--is-inside-work-tree']);
  return result.status === 0 && String(result.stdout ?? '').trim() === 'true';
}

function requireRepo() {
  if (!isRepo()) {
    die(`This folder is not a Git repository. Run first: ${cmdPath('setup')}`);
  }
}

function readLocalConfig(key) {
  const result = run('git', ['config', '--local', '--get', key]);
  return result.status === 0 ? String(result.stdout ?? '').trim() : '';
}

function getOrigin() {
  const result = run('git', ['remote', 'get-url', 'origin']);
  return result.status === 0 ? String(result.stdout ?? '').trim() : '';
}

function expandHome(value) {
  if (value === '~') return homedir();
  if (value.startsWith('~/') || value.startsWith('~\\')) {
    return join(homedir(), value.slice(2));
  }
  return isAbsolute(value) ? value : resolve(CWD, value);
}

function timestamp() {
  const date = new Date();
  const pad = (value) => String(value).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
    '-',
    pad(date.getHours()),
    pad(date.getMinutes()),
    pad(date.getSeconds()),
  ].join('');
}

function cmdPath(subcommand) {
  return IS_WIN
    ? `scripts\\git-account.bat ${subcommand}`
    : `node scripts/git-account.mjs ${subcommand}`;
}

function validateLogin(login) {
  if (!/^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/.test(login)) {
    die(
      `Invalid GitHub login: "${login}". Use letters, digits and hyphens only ` +
        '(39 characters max, no leading or trailing hyphen).'
    );
  }
}

function validateEmail(email) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    die(`Invalid email address: "${email}".`);
  }
  if (!/users\.noreply\.github\.com$/i.test(email)) {
    ui.warn(
      'This email must be added and verified on the GitHub account, otherwise the ' +
        'commits will not be attributed to that account.'
    );
  }
}

function validateAlias(alias) {
  if (!/^[A-Za-z0-9._][A-Za-z0-9._-]*$/.test(alias)) {
    die(
      `Invalid SSH alias: "${alias}". Use letters, digits, dots, hyphens or ` +
        'underscores, without spaces, and do not start with a hyphen.'
    );
  }
  if (alias.toLowerCase() === 'github.com') {
    die('Choose an alias other than "github.com" so the real host is not masked.');
  }
}

async function fetchGitHubUser(login) {
  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(login)}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'git-account-script',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return null;
    const data = await response.json();
    if (!Number.isInteger(data.id) || typeof data.login !== 'string') return null;
    return { id: data.id, login: data.login };
  } catch {
    return null;
  }
}

/**
 * Accepts owner/repo, a GitHub HTTPS URL, or a GitHub SSH URL, and always
 * returns an SSH URL bound to the per-account alias.
 */
function normalizeRemote(input, alias) {
  const value = input.trim().replace(/\/+$/, '');
  if (!value) return null;

  const urlCredentials = value.match(/^([a-z][a-z0-9+.-]*):\/\/([^/@]+)@/i);
  if (
    urlCredentials &&
    (urlCredentials[1].toLowerCase() !== 'ssh' || urlCredentials[2].includes(':'))
  ) {
    die(
      'URL containing an identifier or token refused. Use a GitHub URL without ' +
        'credentials: authentication goes through SSH and no secret is stored.'
    );
  }

  const plain = value.match(/^([A-Za-z0-9_.-]+)\/([A-Za-z0-9_.-]+)$/);
  if (plain) {
    const repo = plain[2].replace(/\.git$/i, '');
    return `git@${alias}:${plain[1]}/${repo}.git`;
  }

  const https = value.match(
    /^(?:https?:\/\/)?(?:www\.)?github\.com\/([^/]+)\/([^/]+)\/?$/i
  );
  if (https) {
    const repo = https[2].replace(/\.git$/i, '');
    return `git@${alias}:${https[1]}/${repo}.git`;
  }

  const scp = value.match(/^git@([^:]+):(.+)$/);
  if (scp) {
    const host = scp[1];
    const repoPath = scp[2].replace(/^\/+/, '').replace(/\.git$/i, '');
    if (
      host.toLowerCase() === 'github.com' ||
      host.toLowerCase() === alias.toLowerCase()
    ) {
      return `git@${alias}:${repoPath}.git`;
    }
    ui.warn(`Non-GitHub remote kept as-is: ${value}`);
    return value;
  }

  const sshUrl = value.match(/^ssh:\/\/git@([^/]+)\/(.+?)\/?$/i);
  if (sshUrl) {
    const host = sshUrl[1];
    const repoPath = sshUrl[2].replace(/\.git$/i, '');
    if (
      host.toLowerCase() === 'github.com' ||
      host.toLowerCase() === alias.toLowerCase()
    ) {
      return `git@${alias}:${repoPath}.git`;
    }
    ui.warn(`Non-GitHub remote kept as-is: ${value}`);
    return value;
  }

  ui.warn(`Unrecognized remote format, kept as-is: ${value}`);
  return value;
}

function sshConfigHasAlias(configPath, alias) {
  if (!existsSync(configPath)) return false;
  const content = readFileSync(configPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const match = line.match(/^\s*Host\s+(.+?)\s*(?:#.*)?$/i);
    if (!match) continue;
    const patterns = match[1].split(/\s+/).filter(Boolean);
    if (patterns.some((pattern) => pattern.toLowerCase() === alias.toLowerCase())) {
      return true;
    }
  }
  return false;
}

function sshPath(value) {
  const home = homedir();
  let output = value;
  const homePrefix = home.toLowerCase();
  if (
    output.toLowerCase().startsWith(homePrefix) &&
    (output.length === home.length || /[\\/]/.test(output[home.length]))
  ) {
    output = `~${output.slice(home.length)}`;
  }
  output = output.replace(/\\/g, '/');
  return /[\s"]/.test(output) ? `"${output.replace(/"/g, '\\"')}"` : output;
}

function buildSshBlock(login, alias, keyPath) {
  return [
    `# GitHub account ${login} (added by scripts/git-account.mjs)`,
    `Host ${alias}`,
    '  HostName github.com',
    '  User git',
    `  IdentityFile ${sshPath(keyPath)}`,
    '  IdentitiesOnly yes',
    '',
  ].join(EOL);
}

function appendSshAlias(configPath, block) {
  mkdirSync(dirname(configPath), { recursive: true });
  let content = existsSync(configPath) ? readFileSync(configPath, 'utf8') : '';
  if (content) {
    const backup = `${configPath}.bak-${timestamp()}`;
    copyFileSync(configPath, backup);
    ui.info(`SSH config backup: ${backup}`);
    if (!content.endsWith('\n')) content += EOL;
    content += EOL;
  }
  writeFileSync(configPath, content + block, 'utf8');
  if (!IS_WIN) {
    try {
      chmodSync(configPath, 0o600);
    } catch {
      // Best effort only.
    }
  }
}

async function testSsh(alias, keyPath, sshConfigPath) {
  ui.step('Testing SSH authentication');
  const result = run(
    'ssh',
    [
      '-T',
      '-F',
      sshConfigPath,
      '-o',
      'BatchMode=yes',
      '-o',
      'StrictHostKeyChecking=accept-new',
      '-o',
      'ConnectTimeout=10',
      `git@${alias}`,
    ],
    { timeout: 15000 }
  );
  const output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim();

  if (/successfully authenticated/i.test(output)) {
    ui.ok('SSH authentication succeeded.');
    const account = output.match(/Hi ([^!]+)!/i);
    if (account) console.log(`  GitHub recognizes account: ${account[1]}`);
    return true;
  }

  ui.warn('SSH authentication is not validated yet.');
  if (result.error) {
    console.log(`  ${result.error.message}`);
  } else if (output) {
    console.log(
      output
        .split(/\r?\n/)
        .map((line) => `  ${line}`)
        .join('\n')
    );
  }
  if (/permission denied/i.test(output)) {
    console.log('  -> Add the public key at https://github.com/settings/ssh/new.');
    if (keyPath) console.log(`  -> If the key has a passphrase: ssh-add "${keyPath}"`);
  } else if (/could not resolve hostname/i.test(output)) {
    console.log(`  -> Check the "Host ${alias}" block in ${sshConfigPath}.`);
  } else if (/could not resolve|connection timed out|network is unreachable/i.test(output)) {
    console.log('  -> Check the network connection.');
  } else if (/bad configuration option|no such identity/i.test(output)) {
    console.log(`  -> Check the "Host ${alias}" block in the SSH config file.`);
  }
  return false;
}

async function setupSsh({ login, email, alias, keyPath, sshConfigPath, yes }) {
  let keyExists = existsSync(keyPath);
  if (keyExists) {
    ui.ok(`SSH key found: ${keyPath}`);
  } else {
    ui.warn(`SSH key not found: ${keyPath}`);
    let generate = false;
    if (IS_TTY) {
      generate = await confirm('Generate a dedicated ed25519 key now?', {
        defaultValue: true,
        yes,
      });
    } else if (yes) {
      ui.warn(
        'Key generation skipped: ssh-keygen needs a terminal for the passphrase.'
      );
    }
    if (generate) {
      closeReadline();
      mkdirSync(dirname(keyPath), { recursive: true });
      const result = run('ssh-keygen', ['-t', 'ed25519', '-C', email, '-f', keyPath], {
        inherit: true,
      });
      keyExists = existsSync(keyPath);
      if (result.error || result.status !== 0 || !keyExists) {
        ui.warn('Key generation failed or was cancelled.');
      } else {
        ui.ok(`SSH key created: ${keyPath}`);
      }
    }
  }

  if (keyExists) {
    const publicKeyPath = `${keyPath}.pub`;
    if (existsSync(publicKeyPath)) {
      const publicKey = readFileSync(publicKeyPath, 'utf8').trim();
      ui.step('Public key');
      console.log(publicKey);
      console.log('Add this key at https://github.com/settings/ssh/new if not already done.');
      if (IS_WIN && IS_TTY) {
        const shouldCopy = await confirm('Copy the public key to the clipboard?', {
          defaultValue: true,
          yes,
        });
        if (shouldCopy) {
          const clip = spawnSync('clip', [], {
            input: publicKey,
            windowsHide: true,
          });
          if (clip.status === 0) ui.ok('Key copied to the clipboard.');
          else ui.warn('Unable to use the clipboard.');
        }
      }
    }
  }

  let aliasReady = sshConfigHasAlias(sshConfigPath, alias);
  if (aliasReady) {
    ui.ok(`SSH alias already present in ${sshConfigPath}: ${alias}`);
  } else {
    const block = buildSshBlock(login, alias, keyPath);
    const shouldAdd = await confirm(`Add the alias "${alias}" to ${sshConfigPath}?`, {
      defaultValue: true,
      yes,
    });
    if (shouldAdd) {
      appendSshAlias(sshConfigPath, block);
      aliasReady = true;
      ui.ok(`SSH alias added to ${sshConfigPath}.`);
    } else {
      ui.warn('SSH alias not added. Add this block manually:');
      console.log(block);
    }
  }

  if (keyExists && aliasReady) {
    await testSsh(alias, keyPath, sshConfigPath);
  }
  return aliasReady;
}

function printSetupSummary({ login, name, email, alias, aliasReady, keyPath, sshConfigPath, remoteUrl }) {
  ui.step('Summary');
  console.log(`  GitHub account : ${login}`);
  console.log(`  Git author     : ${name} <${email}>`);
  console.log(`  SSH alias      : ${alias}${aliasReady ? '' : ' (not configured)'}`);
  console.log(`  SSH key        : ${keyPath}${existsSync(keyPath) ? '' : ' (missing)'}`);
  console.log(`  SSH config     : ${sshConfigPath}`);
  console.log(`  Remote origin  : ${remoteUrl || '(not configured)'}`);

  if (/users\.noreply\.github\.com$/i.test(email)) {
    console.log('  Email          : GitHub noreply address, no personal address exposed.');
  }

  ui.step('Usage');
  console.log(`  ${cmdPath('status')}`);
  console.log(`  ${cmdPath('commit "Commit title" "Optional description"')}`);
  console.log(`  ${cmdPath('commit "Commit title" "Description" --push')}`);
}

async function cmdSetup(options) {
  ui.step('Configuring the GitHub account for this folder');
  console.log(`Folder: ${CWD}`);

  if (!isRepo()) {
    const shouldInit = await confirm(
      'No Git repository here. Initialize one (main branch)?',
      { defaultValue: true, yes: options.init || options.yes }
    );
    if (!shouldInit) {
      die('Setup cancelled: this folder must be a Git repository.');
    }
    closeReadline();
    git(['init', '-b', 'main']);
    ui.ok('Git repository initialized (main branch).');
  } else {
    const root = gitOut(['rev-parse', '--show-toplevel']);
    if (resolve(root) !== resolve(CWD)) {
      ui.info(`Existing repository detected at: ${root}`);
    }
  }

  let login = options.user;
  if (!login) {
    login = await ask('GitHub account (login)');
  }
  login = login.trim();
  validateLogin(login);

  let name = options.name;
  if (name == null) {
    name = await ask('Name shown in commits', { defaultValue: login });
  }
  name = name.trim() || login;

  let email = options.email;
  if (!email) {
    email = await ask('GitHub email (blank = automatic noreply address)', {
      allowEmpty: true,
    });
  }
  if (!email) {
    ui.info('Looking up the noreply address on api.github.com...');
    const account = await fetchGitHubUser(login);
    if (!account) {
      die('Unable to determine the noreply address. Provide --email <verified GitHub email>.');
    }
    email = `${account.id}+${account.login}@users.noreply.github.com`;
    ui.ok(`Using noreply address: ${email}`);
  }
  email = email.trim();
  validateEmail(email);

  const slug = login.toLowerCase();
  const alias = (options.alias ?? `github-${slug}`).trim();
  validateAlias(alias);
  const keyPath = options.key
    ? expandHome(options.key)
    : join(homedir(), '.ssh', `id_ed25519_${slug}`);
  const sshConfigPath = options.sshConfig
    ? expandHome(options.sshConfig)
    : join(homedir(), '.ssh', 'config');

  let remoteInput = options.remote;
  if (remoteInput == null) {
    remoteInput = await ask('GitHub repository (owner/repo, blank = do not configure)', {
      allowEmpty: true,
    });
  }
  const remoteUrl = remoteInput ? normalizeRemote(remoteInput, alias) : null;

  let aliasReady = false;
  if (options.skipSsh) {
    ui.info('SSH setup skipped (--skip-ssh).');
    aliasReady = sshConfigHasAlias(sshConfigPath, alias);
  } else {
    aliasReady = await setupSsh({
      login,
      email,
      alias,
      keyPath,
      sshConfigPath,
      yes: options.yes,
    });
  }

  git(['config', '--local', 'user.name', name]);
  git(['config', '--local', 'user.email', email]);
  git(['config', '--local', 'github.user', login]);
  git(['config', '--local', 'github.authMode', 'ssh']);
  git(['config', '--local', 'github.sshAlias', alias]);
  git(['config', '--local', 'github.sshKey', keyPath]);
  git(['config', '--local', 'github.sshConfig', sshConfigPath]);
  ui.ok('Local Git identity configured.');

  const defaultSshConfig = join(homedir(), '.ssh', 'config');
  if (resolve(sshConfigPath).toLowerCase() !== resolve(defaultSshConfig).toLowerCase()) {
    const sshCommand = `ssh -F "${sshConfigPath.replace(/\\/g, '/').replace(/"/g, '\\"')}"`;
    const existingSshCommand = readLocalConfig('core.sshCommand');
    if (existingSshCommand && existingSshCommand !== sshCommand) {
      ui.warn(`Existing core.sshCommand kept: ${existingSshCommand}`);
    } else {
      git(['config', '--local', 'core.sshCommand', sshCommand]);
      ui.info('Git will use the specified SSH config file for pushes.');
    }
  }

  if (remoteUrl) {
    const current = getOrigin();
    if (!current) {
      git(['remote', 'add', 'origin', remoteUrl]);
      ui.ok(`Remote origin configured: ${remoteUrl}`);
    } else if (current !== remoteUrl) {
      const shouldReplace = await confirm(
        `Remote origin already points to ${current}. Replace it with ${remoteUrl}?`,
        { defaultValue: false, yes: options.yes }
      );
      if (shouldReplace) {
        git(['remote', 'set-url', 'origin', remoteUrl]);
        ui.ok(`Remote origin replaced: ${remoteUrl}`);
      } else {
        ui.warn('Remote origin kept unchanged.');
      }
    } else {
      ui.info(`Remote origin already configured: ${remoteUrl}`);
    }
  } else {
    const current = getOrigin();
    if (current) {
      ui.info(`No remote change requested; current origin: ${current}`);
    } else {
      ui.warn(
        'No remote origin configured. Run setup again with --remote owner/repo to add it.'
      );
    }
  }

  printSetupSummary({
    login,
    name,
    email,
    alias,
    aliasReady,
    keyPath,
    sshConfigPath,
    remoteUrl: getOrigin(),
  });
  return 0;
}

function stagedFiles() {
  const output = gitOut(['diff', '--cached', '--name-only', '-z']);
  return output.split('\0').filter(Boolean);
}

function isSensitivePath(file) {
  const name = basename(file).toLowerCase();
  const example = /\.(example|sample|template)$/.test(name);
  if (name === '.dev.vars' || name.startsWith('.dev.vars.')) {
    return !example;
  }
  if (name === '.env' || name.startsWith('.env.')) {
    return !example;
  }
  if (/^id_(rsa|dsa|ecdsa|ed25519)$/.test(name)) return true;
  if (/\.(pem|key|pfx|p12)$/.test(name)) return true;
  if (name === '.npmrc' || name === '.git-credentials') return true;
  return false;
}

async function cmdCommit(options, positionals) {
  requireRepo();

  const name = readLocalConfig('user.name');
  const email = readLocalConfig('user.email');
  if (!name || !email) {
    die(`No local Git identity. Run first: ${cmdPath('setup')}`);
  }

  let title = positionals[0] ?? '';
  let description = positionals.slice(1).join(' ');

  if (options.bodyFile) {
    if (description) {
      die('Provide either an inline description or --file, not both.');
    }
    const bodyPath = expandHome(options.bodyFile);
    if (!existsSync(bodyPath)) {
      die(`Description file not found: ${bodyPath}`);
    }
    description = readFileSync(bodyPath, 'utf8').replace(/^\uFEFF/, '');
  }

  if (!title) {
    title = await ask('Commit title');
    if (!options.bodyFile) {
      description = await ask('Description (optional, \\n for a line break)', {
        allowEmpty: true,
      });
    }
  }

  title = title.replace(/[\r\n]+/g, ' ').trim();
  if (!title) die('The commit title is empty.');
  if (title.length > 100) {
    ui.warn(`Long title (${title.length} characters); ideally keep it under 72.`);
  }

  if (!options.bodyFile) {
    description = description.replace(/\\n/g, '\n');
  }
  description = description.replace(/\r\n/g, '\n').trim();

  ui.info('Staging all changes (git add -A)...');
  git(['add', '-A']);

  const staged = stagedFiles();
  if (staged.length === 0) {
    ui.ok('Nothing to commit: no changes.');
    return 0;
  }

  const sensitive = staged.filter(isSensitivePath);
  if (sensitive.length > 0) {
    ui.warn('Potentially sensitive files staged:');
    for (const file of sensitive) console.log(`  - ${file}`);
    const shouldCommit = options.force
      ? true
      : await confirm('Commit anyway?', { defaultValue: false });
    if (!shouldCommit) {
      die('Commit cancelled. The files remain staged; unstage them with git reset.');
    }
    ui.warn('Commit forced with sensitive files.');
  }

  const commitArgs = ['commit', '-m', title];
  if (description) commitArgs.push('-m', description);

  ui.info(`Committing ${staged.length} file(s)...`);
  const result = git(commitArgs, { inherit: true, allowFailure: true });
  if (result.error) {
    die(`Unable to run Git: ${result.error.message}`);
  }
  if (result.status !== 0) {
    ui.error('The commit failed (hook, conflict or locked index?).');
    return result.status ?? 1;
  }

  const summary = gitOut(['log', '-1', '--format=%h%x09%s%x09%an <%ae>']);
  ui.ok(`Commit created: ${summary}`);

  if (options.push) {
    return cmdPush();
  }
  console.log(`To push these changes: ${cmdPath('push')}`);
  return 0;
}

function cmdPush() {
  requireRepo();
  const remote = getOrigin();
  if (!remote) {
    die(`No remote origin. Run: ${cmdPath('setup --remote owner/repo')}`);
  }

  const branch = gitOut(['branch', '--show-current'], { allowFailure: true });
  if (!branch) {
    die('HEAD is detached: switch to a branch before pushing.');
  }

  const hasHead = run('git', ['rev-parse', '--verify', 'HEAD']).status === 0;
  if (!hasHead) {
    die('Nothing to push: no commits yet.');
  }

  ui.info(`Pushing to origin (branch ${branch})...`);
  const result = git(['push', '-u', 'origin', 'HEAD'], { inherit: true, allowFailure: true });
  if (result.error) {
    die(`Unable to run Git: ${result.error.message}`);
  }
  if (result.status !== 0) {
    ui.error('The push failed.');
    if (/^git@/i.test(remote)) {
      console.log(`Check the SSH alias and key: ${cmdPath('status')}`);
    }
    return result.status ?? 1;
  }

  ui.ok('Push complete.');
  return 0;
}

function statusCounts() {
  const output = gitOut(['status', '--porcelain=v1']);
  let staged = 0;
  let unstaged = 0;
  let untracked = 0;
  for (const line of output.split(/\r?\n/).filter(Boolean)) {
    if (line.startsWith('##')) continue;
    const index = line[0];
    const worktree = line[1];
    if (index === '?' && worktree === '?') {
      untracked += 1;
    } else {
      if (index !== ' ') staged += 1;
      if (worktree !== ' ') unstaged += 1;
    }
  }
  return { staged, unstaged, untracked };
}

function cmdStatus() {
  ui.step('Repository status');
  console.log(`Folder: ${CWD}`);
  if (!isRepo()) {
    ui.warn('This folder is not a Git repository (or is outside a repository).');
    console.log(`Run: ${cmdPath('setup')}`);
    return 0;
  }

  const root = gitOut(['rev-parse', '--show-toplevel']);
  const branch = gitOut(['branch', '--show-current'], { allowFailure: true }) || '(detached)';
  const name = readLocalConfig('user.name');
  const email = readLocalConfig('user.email');
  const login = readLocalConfig('github.user');
  const alias = readLocalConfig('github.sshAlias');
  const keyPath = readLocalConfig('github.sshKey');
  const remote = getOrigin();
  const counts = statusCounts();
  const last = gitOut(['log', '-1', '--format=%h %s'], { allowFailure: true });

  console.log(`Repository: ${root} (branch ${branch})`);
  console.log(
    `Account   : ${name || '(not configured)'} <${email || '?'}>${
      login ? ` - GitHub ${login}` : ''
    }`
  );
  console.log(`Remote    : ${remote || '(not configured)'}`);

  if (alias) {
    const defaultSshConfig = join(homedir(), '.ssh', 'config');
    const sshConfigPath = readLocalConfig('github.sshConfig') || defaultSshConfig;
    const aliasConfigured = sshConfigHasAlias(sshConfigPath, alias);
    const keyConfigured = keyPath ? existsSync(expandHome(keyPath)) : false;
    console.log(
      `SSH       : ${alias}${aliasConfigured ? '' : ' - alias missing from SSH config'}` +
        (keyPath ? ` - key ${keyConfigured ? 'present' : 'missing'}` : '')
    );
  } else {
    console.log('SSH       : (not configured)');
  }

  console.log(
    `Status    : ${counts.staged} staged, ${counts.unstaged} modified, ` +
      `${counts.untracked} untracked`
  );
  console.log(`Latest    : ${last || 'no commits'}`);

  const hasHead = run('git', ['rev-parse', '--verify', 'HEAD']).status === 0;
  if (hasHead) {
    const upstream = gitOut(
      ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{u}'],
      { allowFailure: true }
    );
    if (upstream) {
      const ahead = Number(
        gitOut(['rev-list', '--count', `@{u}..HEAD`], { allowFailure: true }) || 0
      );
      const behind = Number(
        gitOut(['rev-list', '--count', `HEAD..@{u}`], { allowFailure: true }) || 0
      );
      console.log(`Upstream  : ${upstream} (${ahead} to push, ${behind} to pull)`);
    } else {
      console.log('Upstream  : none (the first push will set it)');
    }
  }

  if (!name || !email) {
    ui.warn('No local identity. Run setup to bind this folder to a GitHub account.');
  }
  return 0;
}

function printHelp() {
  const command = IS_WIN ? 'scripts\\git-account.bat' : 'node scripts/git-account.mjs';
  console.log(`git-account ${VERSION} - per-folder GitHub account and commits attributed to it

Run from the root of the repository you want to configure.

Usage:
  ${command} setup [options]
  ${command} commit "<title>" ["<description>"] [--push]
  ${command} push
  ${command} status
  ${command} help

Options for setup:
  -u, --user <login>        GitHub account login to bind to this folder
  -n, --name <name>         Name shown in commits (default: login)
  -e, --email <email>       Email verified on GitHub (default: automatic noreply)
  -r, --remote <repo>       owner/repo, GitHub HTTPS URL or GitHub SSH URL
      --alias <alias>       SSH alias (default: github-<login>)
      --key <path>          SSH key (default: ~/.ssh/id_ed25519_<login>)
      --ssh-config <path>   SSH config file (default: ~/.ssh/config)
      --skip-ssh            Do not modify the SSH config file or keys
      --init                Initialize the repository without asking
  -y, --yes                 Accept confirmations

Options for commit:
  -F, --file <file>         Read the description from a UTF-8 file
      --push                Push the commit after creating it
      --force               Allow staged sensitive files

Tip: for messages containing special characters (%, &, quotes), use -F file.txt.

Security:
  - No token or password is stored in the repository.
  - The identity is written to .git/config (--local), never to the global config.
  - One SSH alias per account keeps multiple GitHub accounts separate.
  - An email not verified on GitHub creates commits not attributed to the account.

Examples:
  ${command} setup
  ${command} setup --user alice --email 123456+alice@users.noreply.github.com --remote alice/FreeboxProxy
  ${command} commit "feat: add the cache" "Description on several lines\\nSecond line"
  ${command} commit "fix: fix the route" -F message.txt --push
`);
}

function parseArgs(argv) {
  const options = {};
  const positionals = [];
  const values = new Map([
    ['-u', 'user'],
    ['--user', 'user'],
    ['-n', 'name'],
    ['--name', 'name'],
    ['-e', 'email'],
    ['--email', 'email'],
    ['-r', 'remote'],
    ['--remote', 'remote'],
    ['--alias', 'alias'],
    ['--key', 'key'],
    ['--ssh-config', 'sshConfig'],
    ['-F', 'bodyFile'],
    ['--file', 'bodyFile'],
  ]);
  const booleans = new Map([
    ['-y', 'yes'],
    ['--yes', 'yes'],
    ['--init', 'init'],
    ['--skip-ssh', 'skipSsh'],
    ['--push', 'push'],
    ['--force', 'force'],
    ['-h', 'help'],
    ['--help', 'help'],
    ['-v', 'version'],
    ['--version', 'version'],
  ]);

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--') {
      positionals.push(...argv.slice(index + 1));
      break;
    }
    if (booleans.has(arg)) {
      options[booleans.get(arg)] = true;
      continue;
    }
    if (values.has(arg)) {
      const key = values.get(arg);
      const value = argv[index + 1];
      if (value === undefined) die(`Missing value for ${arg}.`);
      options[key] = value;
      index += 1;
      continue;
    }
    const inline = arg.match(/^(--[a-z-]+)=(.*)$/i);
    if (inline && values.has(inline[1])) {
      options[values.get(inline[1])] = inline[2];
      continue;
    }
    positionals.push(arg);
  }

  return { options, positionals };
}

async function main() {
  const { options, positionals } = parseArgs(process.argv.slice(2));

  if (options.version) {
    console.log(`git-account ${VERSION}`);
    return 0;
  }
  if (options.help) {
    printHelp();
    return 0;
  }

  const command = (positionals.shift() ?? '').toLowerCase();
  if (!command) {
    printHelp();
    return 0;
  }

  switch (command) {
    case 'setup':
    case 'config':
      return cmdSetup(options);
    case 'commit':
      return cmdCommit(options, positionals);
    case 'push':
      return cmdPush();
    case 'status':
      return cmdStatus();
    case 'help':
      printHelp();
      return 0;
    default:
      die(`Unknown command: "${command}". Run ${cmdPath('help')} for help.`);
  }
}

try {
  const gitProbe = run('git', ['--version']);
  if (gitProbe.error || gitProbe.status !== 0) {
    die('Git was not found. Install Git then reopen the terminal.');
  }
  const exitCode = await main();
  closeReadline();
  process.exitCode = exitCode ?? 0;
} catch (error) {
  closeReadline();
  if (error instanceof CliError) {
    console.error(`\n${paint('31', 'ERROR')} ${error.message}`);
  } else if (error?.code === 'ABORT_ERR' || error?.name === 'AbortError') {
    console.error(`\n${paint('31', 'ERROR')} Operation cancelled.`);
  } else {
    console.error(`\n${paint('31', 'ERROR')} ${error?.stack ?? error}`);
  }
  process.exitCode = 1;
}
