import * as yup from "yup";

export const inviteUserSchema = yup.object().shape({
  email: yup
    .string()
    .trim()
    .email("Invalid email format")
    .required("Email is required"),

  firstName: yup
    .string()
    .trim()
    .matches(/^[A-Za-z\s]{2,30}$/, "First Name should be letters (2-30 characters)")
    .required("First name is required"),

  lastName: yup
    .string()
    .trim()
    .matches(/^[A-Za-z\s]{2,30}$/, "Last Name should be letters allowed (2-30 characters)")
    .required("Last name is required"),

  role: yup.string().required("Role is required"),

  designation: yup.string().required("Designation is required"),
});
const nameValidation = yup
  .string()
  .trim()
  .matches(/^[A-Za-z\s]{2,30}$/, "Only letters allowed (2-30 characters)")
  .required("This field is required");

// 🔹 Edit Schema (without email)
export const editUserSchema = yup.object().shape({
  firstName: nameValidation.label("First Name"),

  lastName: nameValidation.label("Last Name"),

  role_id: yup.string().required("Role is required"),

  designation_id: yup.string().required("Designation is required"),
});