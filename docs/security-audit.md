### Incident: `npm audit fix --force` (2026-12-05)

Running `npm audit fix --force` "fixed" the `@expo/fingerprint` findings by downgrading
`expo` from `~58.1.0` to `^52.0.49` (a different SDK). Metro and the Expo CLI no longer
matched and the dev server failed with `ERR_PACKAGE_PATH_NOT_EXPORTED`
(`metro/src/lib/TerminalReporter`).

Recovery: restored `package.json` and `package-lock.json` from the last commit, `npm ci`,
then re-added only the needed package with `--save-exact`.

Rule: never run `npm audit fix --force` on an Expo project. Use `npx expo install --fix`,
which only installs versions compatible with the current SDK.
