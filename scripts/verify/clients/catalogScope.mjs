/** Keep native-client catalog checks within this fork's Android public scope. */
export const SCOPED_CLIENT_FAMILIES = ["artifact"];
export const SCOPED_CLIENT_SETUP_ARGUMENTS = [
  "--tool-families",
  SCOPED_CLIENT_FAMILIES.join(","),
];
