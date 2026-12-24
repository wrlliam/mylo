"use client";

import { createAuthClient } from "better-auth/react";

// No baseURL: requests go to whatever address the page was opened on, so one image fits any domain.
export const authClient = createAuthClient();
