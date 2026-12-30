import { useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const addressFields = [
  "fullName",
  "email",
  "mobile",
  "address",
  "city",
  "state",
  "pincode",
];
const deliveryFields = ["deliveryMethod", "deliveryDate", "recipients"];

const requiredText = (label) =>
  z.string().trim().min(1, `${label} is required`);

function isValidDeliveryDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const selectedDate = new Date(year, month - 1, day);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    selectedDate.getFullYear() === year &&
    selectedDate.getMonth() === month - 1 &&
    selectedDate.getDate() === day &&
    selectedDate >= today
  );
}

const checkoutSchema = z.object({
  fullName: requiredText("Full name").min(2, "Enter your full name"),
  email: requiredText("Email").email("Enter a valid email address"),
  mobile: requiredText("Mobile number").refine((value) => {
    const digits = value.replace(/\D/g, "");
    return /^[+()\d\s-]+$/.test(value) && digits.length >= 7 && digits.length <= 15;
  }, "Enter a valid mobile number"),
  address: requiredText("Address").min(5, "Enter your complete address"),
  city: requiredText("City"),
  state: requiredText("State"),
  pincode: z
    .string()
    .min(1, "PIN code is required")
    .regex(/^\d{6}$/, "PIN code must contain exactly 6 digits"),
  deliveryMethod: z.enum(["standard", "express"], {
    error: "Select a delivery method",
  }),
  deliveryDate: z
    .string()
    .min(1, "Select a delivery date")
    .refine(isValidDeliveryDate, "Choose a valid date today or later"),
  recipients: z
    .array(
      z.object({
        name: requiredText("Recipient name"),
        email: requiredText("Recipient email").email(
          "Enter a valid recipient email",
        ),
      }),
    )
    .min(1, "Add at least one gift recipient"),
});

function getToday() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

function Field({ name, label, register, errors, type = "text", ...inputProps }) {
  const error = errors[name];
  const errorId = `${name}-error`;

  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={name}>
        {label}
      </label>
      <input
        className={`form-control${error ? " is-invalid" : ""}`}
        id={name}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        {...register(name)}
        {...inputProps}
      />
      {error && (
        <div className="invalid-feedback" id={errorId}>
          {error.message}
        </div>
      )}
    </div>
  );
}

function findFirstErrorPath(errors, prefix = "") {
  if (!errors || typeof errors !== "object") {
    return null;
  }
  if (typeof errors.message === "string" && prefix) {
    return prefix;
  }

  for (const [key, value] of Object.entries(errors)) {
    if (key === "ref" || key === "types" || key === "message") {
      continue;
    }
    const path = findFirstErrorPath(value, prefix ? `${prefix}.${key}` : key);
    if (path) {
      return path;
    }
  }
  return null;
}

function getStepForError(path) {
  const field = path.split(".")[0];
  if (addressFields.includes(field)) {
    return 1;
  }
  if (deliveryFields.includes(field)) {
    return 2;
  }
  return 3;
}

function Checkout() {
  const [activeStep, setActiveStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const {
    register,
    control,
    trigger,
    handleSubmit,
    setFocus,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: "",
      email: "",
      mobile: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      deliveryMethod: "standard",
      deliveryDate: "",
      recipients: [{ name: "", email: "" }],
    },
    shouldFocusError: false,
  });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "recipients",
  });
  const values = useWatch({ control });

  async function advanceStep() {
    const fieldsForStep = activeStep === 1 ? addressFields : deliveryFields;
    const isValid = await trigger(fieldsForStep, { shouldFocus: true });

    if (isValid) {
      setActiveStep((step) => step + 1);
    }
  }

  function placeOrder() {
    setOrderPlaced(true);
  }

  function handleFormSubmit(event) {
    if (activeStep < 3) {
      event.preventDefault();
      void advanceStep();
      return;
    }
    void handleSubmit(placeOrder, handleInvalidSubmit)(event);
  }

  function handleInvalidSubmit(submitErrors) {
    const firstError = findFirstErrorPath(submitErrors);
    if (!firstError) {
      return;
    }
    const errorStep = getStepForError(firstError);
    setActiveStep(errorStep);
    requestAnimationFrame(() => setFocus(firstError));
  }

  const deliveryDate = values.deliveryDate
    ? new Date(`${values.deliveryDate}T00:00:00`).toLocaleDateString()
    : "";

  return (
    <main className="container py-5">
      <div className="col-md-10 col-lg-9 col-xl-8 mx-auto">
        <h1 className="h2 mb-2">Checkout</h1>
        <p className="text-secondary mb-4">
          Complete each step to place your order.
        </p>

        <div className="d-flex align-items-center gap-2 mb-4">
          {["Address", "Delivery", "Review"].map((label, index) => {
            const step = index + 1;
            return (
              <div
                className={`flex-fill text-center border-bottom pb-2 ${
                  activeStep === step
                    ? "border-primary border-3 text-primary fw-semibold"
                    : "text-secondary"
                }`}
                aria-current={activeStep === step ? "step" : undefined}
                key={label}
              >
                <span className="badge rounded-pill bg-secondary me-1">
                  {step}
                </span>
                {label}
              </div>
            );
          })}
        </div>

        <form
          className="card shadow-sm"
          noValidate
          onSubmit={handleFormSubmit}
        >
          <div className="card-body p-4">
            {activeStep === 1 && (
              <section aria-labelledby="address-heading">
                <h2 className="h4 mb-4" id="address-heading">
                  Shipping address
                </h2>
                <Field
                  name="fullName"
                  label="Full name"
                  register={register}
                  errors={errors}
                  autoComplete="name"
                />
                <div className="row">
                  <div className="col-md-6">
                    <Field
                      name="email"
                      label="Email"
                      register={register}
                      errors={errors}
                      type="email"
                      autoComplete="email"
                    />
                  </div>
                  <div className="col-md-6">
                    <Field
                      name="mobile"
                      label="Mobile number"
                      register={register}
                      errors={errors}
                      type="tel"
                      autoComplete="tel"
                    />
                  </div>
                </div>
                <Field
                  name="address"
                  label="Complete address"
                  register={register}
                  errors={errors}
                  autoComplete="street-address"
                />
                <div className="row">
                  <div className="col-md-4">
                    <Field
                      name="city"
                      label="City"
                      register={register}
                      errors={errors}
                      autoComplete="address-level2"
                    />
                  </div>
                  <div className="col-md-4">
                    <Field
                      name="state"
                      label="State"
                      register={register}
                      errors={errors}
                      autoComplete="address-level1"
                    />
                  </div>
                  <div className="col-md-4">
                    <Field
                      name="pincode"
                      label="6-digit PIN code"
                      register={register}
                      errors={errors}
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="postal-code"
                    />
                  </div>
                </div>
              </section>
            )}

            {activeStep === 2 && (
              <section aria-labelledby="delivery-heading">
                <h2 className="h4 mb-4" id="delivery-heading">
                  Delivery details
                </h2>
                <div className="mb-3">
                  <label className="form-label" htmlFor="deliveryMethod">
                    Delivery method
                  </label>
                  <select
                    className={`form-select${errors.deliveryMethod ? " is-invalid" : ""}`}
                    id="deliveryMethod"
                    aria-describedby={
                      errors.deliveryMethod ? "deliveryMethod-error" : undefined
                    }
                    {...register("deliveryMethod")}
                  >
                    <option value="standard">Standard delivery</option>
                    <option value="express">Express delivery</option>
                  </select>
                  {errors.deliveryMethod && (
                    <div className="invalid-feedback" id="deliveryMethod-error">
                      {errors.deliveryMethod.message}
                    </div>
                  )}
                </div>

                <div className="mb-4">
                  <label className="form-label" htmlFor="deliveryDate">
                    Delivery date
                  </label>
                  <input
                    className={`form-control${errors.deliveryDate ? " is-invalid" : ""}`}
                    id="deliveryDate"
                    type="date"
                    min={getToday()}
                    aria-describedby={
                      errors.deliveryDate ? "deliveryDate-error" : undefined
                    }
                    {...register("deliveryDate")}
                  />
                  {errors.deliveryDate && (
                    <div className="invalid-feedback" id="deliveryDate-error">
                      {errors.deliveryDate.message}
                    </div>
                  )}
                </div>

                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h3 className="h5 mb-0">Gift recipients</h3>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    type="button"
                    onClick={() => append({ name: "", email: "" })}
                  >
                    Add recipient
                  </button>
                </div>
                {typeof errors.recipients?.message === "string" && (
                  <div className="text-danger small mb-3" role="alert">
                    {errors.recipients.message}
                  </div>
                )}
                {fields.map((field, index) => {
                  const recipientErrors = errors.recipients?.[index] || {};
                  return (
                    <div className="border rounded p-3 mb-3" key={field.id}>
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <h4 className="h6 mb-0">Recipient {index + 1}</h4>
                        <button
                          className="btn btn-outline-danger btn-sm"
                          type="button"
                          disabled={fields.length === 1}
                          onClick={() => remove(index)}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mb-3">
                        <label
                          className="form-label"
                          htmlFor={`recipients.${index}.name`}
                        >
                          Name
                        </label>
                        <input
                          className={`form-control${recipientErrors.name ? " is-invalid" : ""}`}
                          id={`recipients.${index}.name`}
                          aria-describedby={
                            recipientErrors.name
                              ? `recipient-${index}-name-error`
                              : undefined
                          }
                          {...register(`recipients.${index}.name`)}
                        />
                        {recipientErrors.name && (
                          <div
                            className="invalid-feedback"
                            id={`recipient-${index}-name-error`}
                          >
                            {recipientErrors.name.message}
                          </div>
                        )}
                      </div>
                      <div className="mb-0">
                        <label
                          className="form-label"
                          htmlFor={`recipients.${index}.email`}
                        >
                          Email
                        </label>
                        <input
                          className={`form-control${recipientErrors.email ? " is-invalid" : ""}`}
                          id={`recipients.${index}.email`}
                          type="email"
                          aria-describedby={
                            recipientErrors.email
                              ? `recipient-${index}-email-error`
                              : undefined
                          }
                          {...register(`recipients.${index}.email`)}
                        />
                        {recipientErrors.email && (
                          <div
                            className="invalid-feedback"
                            id={`recipient-${index}-email-error`}
                          >
                            {recipientErrors.email.message}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </section>
            )}

            {activeStep === 3 && (
              <section aria-labelledby="review-heading">
                <h2 className="h4 mb-4" id="review-heading">
                  Review your order
                </h2>
                <h3 className="h5">Shipping address</h3>
                <dl className="row mb-4">
                  <dt className="col-sm-4">Full name</dt>
                  <dd className="col-sm-8">{values.fullName}</dd>
                  <dt className="col-sm-4">Email</dt>
                  <dd className="col-sm-8">{values.email}</dd>
                  <dt className="col-sm-4">Mobile</dt>
                  <dd className="col-sm-8">{values.mobile}</dd>
                  <dt className="col-sm-4">Address</dt>
                  <dd className="col-sm-8">{values.address}</dd>
                  <dt className="col-sm-4">City / State</dt>
                  <dd className="col-sm-8">
                    {values.city}, {values.state}
                  </dd>
                  <dt className="col-sm-4">PIN code</dt>
                  <dd className="col-sm-8">{values.pincode}</dd>
                </dl>

                <h3 className="h5">Delivery</h3>
                <dl className="row mb-4">
                  <dt className="col-sm-4">Method</dt>
                  <dd className="col-sm-8">
                    {values.deliveryMethod === "express" ? "Express" : "Standard"}
                  </dd>
                  <dt className="col-sm-4">Date</dt>
                  <dd className="col-sm-8">{deliveryDate}</dd>
                </dl>

                <h3 className="h5">Gift recipients</h3>
                {values.recipients.map((recipient, index) => (
                  <div className="border rounded p-3 mb-2" key={fields[index]?.id || index}>
                    <div className="fw-semibold">{recipient.name}</div>
                    <div className="text-secondary">{recipient.email}</div>
                  </div>
                ))}
              </section>
            )}
          </div>

          <div className="card-footer bg-white d-flex justify-content-between p-3">
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={() => setActiveStep((step) => Math.max(1, step - 1))}
              disabled={activeStep === 1}
            >
              Back
            </button>
            {activeStep < 3 ? (
              <button
                className="btn btn-primary"
                type="button"
                onClick={advanceStep}
              >
                Continue
              </button>
            ) : (
              <button
                className="btn btn-success"
                type="submit"
                disabled={orderPlaced}
              >
                Place order
              </button>
            )}
          </div>
        </form>

        {orderPlaced && (
          <div className="alert alert-success mt-4" role="status">
            <h2 className="h5 alert-heading">Order placed successfully!</h2>
            <p className="mb-0">
              Thank you, {values.fullName}. Your delivery is scheduled for{" "}
              {deliveryDate}.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

export default Checkout;
