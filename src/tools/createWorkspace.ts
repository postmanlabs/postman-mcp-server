import { z } from 'zod';
import { PostmanAPIClient, ContentType } from '../clients/postman.js';
import { IsomorphicHeaders, CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { ServerContext, asMcpError, McpError } from './utils/toolHelpers.js';

export const method = 'createWorkspace';
export const title = 'Create a workspace';
export const description =
  'Creates a new [workspace](https://learning.postman.com/docs/collaborating-in-postman/using-workspaces/creating-workspaces/).\n\n- Before creating a team workspace, call getTeams. If it returns teams, the account is in a Postman Organization: \\`workspace.teamId\\` is required and must be one of those teams, not the organization ID that getAuthenticatedUser returns as \\`teamId\\`. Ask the user which team to use rather than picking one, and avoid defaulting to a large company-wide team. If getTeams fails, use the \\`teamId\\` from getAuthenticatedUser.\n- If a \\`teamId\\` is rejected with \\`forbiddenError\\` ("You are not authorized to perform this action"), or the API answers \\`invalidParamError\\` ("Only personal workspaces (internal) can be created outside team"), the account is likely in an organization. Retry with a team ID from getTeams. Do not fall back to a \\`personal\\` workspace: it cannot be shared with a team without moving it.\n- \\`forbiddenError\\` can also mean the user may not create workspaces. Admins and Super Admins can restrict workspace creation or require approval for team workspaces.\n- Private and [Partner Workspaces](https://learning.postman.com/docs/collaborating-in-postman/using-workspaces/partner-workspaces/) are available on Postman Team and Enterprise plans.\n- Public team workspace names must be unique, and there are rate limits when publishing public workspaces.\n';
export const parameters = z.object({
  workspace: z
    .object({
      name: z.string().describe("The workspace's name."),
      type: z
        .enum(['personal', 'private', 'public', 'team', 'partner'])
        .describe(
          'The type of workspace:\n- `personal`\n- `private` — Private workspaces are available on Postman [**Team** and **Enterprise** plans](https://www.postman.com/pricing).\n- `public`\n- `team`\n- `partner` — [Partner Workspaces](https://learning.postman.com/docs/collaborating-in-postman/using-workspaces/partner-workspaces/) are available on Postman [**Team** and **Enterprise** plans](https://www.postman.com/pricing)).\n'
        ),
      description: z.string().describe("The workspace's description.").optional(),
      about: z.string().describe('A brief summary about the workspace.').optional(),
      teamId: z
        .string()
        .describe(
          'The ID of the team that owns the workspace. Required in a Postman Organization, where it must be one of the teams returned by getTeams. In an organization, the `teamId` returned by getAuthenticatedUser is the organization ID, which is not a valid value here.\n'
        )
        .optional(),
    })
    .describe('Information about the workspace.')
    .optional(),
});
export const annotations = {
  title: 'Create a workspace',
  readOnlyHint: false,
  openWorldHint: true,
  destructiveHint: false,
  idempotentHint: false,
};

export async function handler(
  args: z.infer<typeof parameters>,
  extra: { client: PostmanAPIClient; headers?: IsomorphicHeaders; serverContext?: ServerContext }
): Promise<CallToolResult> {
  try {
    const endpoint = `/workspaces`;
    const query = new URLSearchParams();
    const url = query.toString() ? `${endpoint}?${query.toString()}` : endpoint;
    const bodyPayload: any = {};
    if (args.workspace !== undefined) bodyPayload.workspace = args.workspace;
    const options: any = {
      body: JSON.stringify(bodyPayload),
      contentType: ContentType.Json,
      headers: extra.headers,
    };
    const result = await extra.client.post(url, options);
    return {
      content: [
        {
          type: 'text',
          text: `${typeof result === 'string' ? result : JSON.stringify(result, null, 2)}`,
        },
      ],
    };
  } catch (e: unknown) {
    if (e instanceof McpError) {
      throw e;
    }
    throw asMcpError(e);
  }
}
