/**
 * Handlers for shelves.
 *
 * Endpoints the approved API spec declares for the shelves component.
 *
 * Every handler is a stub returning a placeholder. The shape comes from the approved
 * API spec; the behaviour does not exist yet.
 */
import { Router } from "express";

import { ApiErrorOut, ShelvesOut } from "../api-models.js";
import { ERR_UNAUTHENTICATED } from "../errors.js";
import { registry } from "../openapi.js";
import { listShelves } from "../shelves/service.js";
import { requireSession } from "./api.js";

export const router = Router();

/** List the signed-in user's shelves by name. */
registry.registerPath({
  method: "get",
  path: "/shelves",
  operationId: "get_shelves",
  summary: "List the signed-in user's shelves by name.",
  responses: {
    200: {
      description: "The signed-in user's shelves",
      content: { "application/json": { schema: ShelvesOut } },
    },
    401: {
      description: ERR_UNAUTHENTICATED.message,
      content: { "application/json": { schema: ApiErrorOut } },
    },
  },
});
router.get("/shelves", (req, res) => {
  const userId = requireSession(req, res);
  if (!userId) return;

  listShelves(userId).then((result) => {
    res.status(200).json(result);
  });
});
