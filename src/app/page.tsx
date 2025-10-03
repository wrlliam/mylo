import * as React from "react";
import { Button } from "../components/ui/button";
import LoginComponent from "@/components/auth/login";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export default async function App() {

  return (
    <div>
      <LoginComponent />
    </div>
  );
}
