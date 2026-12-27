import { runCommand } from "./command.util.ts";

export async function findGitErrors(tag: string) {
  const [status, localTag, remoteTag] = await Promise.all([
    runCommand("git status --porcelain"),
    runCommand(`git tag --list ${tag}`),
    runCommand(`git ls-remote --tags origin refs/tags/${tag}`),
  ]);
  const errors: string[] = [];
  // A tag leva só o que está em commit: arquivo esquecido passaria aqui e faltaria nela.
  if (status.trim()) {
    errors.push(`há mudança sem commit:\n${status.trimEnd()}`);
  }
  if (localTag.trim()) errors.push(`a tag ${tag} já existe neste clone.`);
  if (remoteTag.trim()) errors.push(`a tag ${tag} já existe no GitHub.`);
  return errors;
}
