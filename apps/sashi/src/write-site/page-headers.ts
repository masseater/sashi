import { contentSecurityPolicy, securityHeaders } from "@r_masseater/workers-otel/security-headers";
import { headerLines } from "@r_masseater/workers-otel/security-headers/static";
import { Array as Arr, pipe } from "effect";

import { BASE_PATH } from "#/config/index.ts";

/** @hime5 sashi.page-headers.policy */
const policy = contentSecurityPolicy({ script: [], style: [], image: ["https:"] });

/** @hime5 sashi.page-headers.page-headers */
export const pageHeaders = pipe(
  [
    `${BASE_PATH}/*`,
    ...headerLines(securityHeaders({ credentialless: true })),
    `  Content-Security-Policy: ${policy}`,
    "",
  ],
  Arr.join("\n"),
);
