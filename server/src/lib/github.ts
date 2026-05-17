// portfolio-backend/src/lib/github.ts
// Sends a GitHub repository collaborator invite via the REST API.
// Requires a fine-grained PAT with:
//   Repository permissions → Members → Read & Write

const GITHUB_TOKEN = process.env.GITHUB_TOKEN!;
const GITHUB_OWNER = process.env.GITHUB_OWNER!;

/**
 * Invite a GitHub user as a read-only collaborator on a private repo.
 * @param repo  - repo name only, e.g. "finxl-wms-pro"  (comes from Product.githubRepo)
 * @param username - buyer's GitHub username (without @)
 */
export async function sendGithubInvite(
  repo: string,
  username: string,
): Promise<void> {
  if (!GITHUB_TOKEN || !GITHUB_OWNER) {
    throw new Error("GITHUB_TOKEN and GITHUB_OWNER must be set in .env");
  }

  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${repo}/collaborators/${username}`;

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ permission: "pull" }), // read-only
  });

  // 201 = invite sent  |  204 = already a collaborator — both are fine
  if (res.status !== 201 && res.status !== 204) {
    const text = await res.text();
    throw new Error(`GitHub invite failed [${res.status}]: ${text}`);
  }
}
