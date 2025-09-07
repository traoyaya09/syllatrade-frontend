// src/pages/CreateUserPage.js
import React from "react";
import EditUserPage from "./EditUserPage";

export default function CreateUserPage() {
  // Simply render EditUserPage without an ID to indicate "create"
  return <EditUserPage />;
}
