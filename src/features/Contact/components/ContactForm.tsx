"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components";
import { CONTACT_FORM_DATA } from "@/data";
import { Controller } from "react-hook-form";
import {
  FieldError,
  Form,
  Input,
  Label,
  TextArea,
  TextField,
} from "react-aria-components";

import {
  formatErrorMessage,
  getContactFieldState,
  getVisibleFieldError,
} from "../contact.helpers";
import { MESSAGE_MIN_LENGTH } from "../contact.schema";
import type { ContactFieldProps } from "../contact.types";
import { useContactForm } from "../useContactForm";

import styles from "./Contact.module.scss";

function ContactField({
  name,
  state,
  children,
  trailing,
  multiline = false,
}: ContactFieldProps) {
  return (
    <div
      className={[
        styles.contact__field,
        styles[`contact__field--${state}`],
        multiline ? styles["contact__field--multiline"] : "",
      ]
        .filter(Boolean)
        .join(" ")}
      data-field={name}
    >
      {children}
      {trailing}
    </div>
  );
}

function ContactFieldLabel({ children }: { children: ReactNode }) {
  return (
    <Label className={styles["contact__field-label"]}>
      {children}
      <span className={styles["contact__field-required"]} aria-hidden="true">
        *
      </span>
    </Label>
  );
}

export default function ContactForm() {
  const {
    checkIcon: CheckIcon,
    submitIcon: SubmitIcon,
    clearIcon: ClearIcon,
  } = CONTACT_FORM_DATA;

  const {
    formRef,
    control,
    values,
    errors,
    touchedFields,
    isSubmitting,
    isSubmitted,
    submit,
    clear,
  } = useContactForm();

  // plays the clear icon's 360deg spin once per press
  const [isClearSpinning, setIsClearSpinning] = useState(false);

  const handleClear = () => {
    clear();
    setIsClearSpinning(true);
  };

  // ---- form actions ----
  const formActions = [
    {
      key: "submit",
      type: "submit" as const,
      className: styles.contact__submit,
      label: isSubmitting
        ? CONTACT_FORM_DATA.sendingLabel
        : CONTACT_FORM_DATA.submitLabel,
      icon: <SubmitIcon />,
      iconPosition: "right" as const,
      preventFocusOnPress: false,
      onPress: undefined,
    },
    {
      key: "clear",
      type: "button" as const,
      className: styles.contact__clear,
      label: CONTACT_FORM_DATA.clearLabel,
      icon: (
        <span
          className={[
            styles["contact__clear-icon"],
            isClearSpinning ? styles["contact__clear-icon--spin"] : "",
          ]
            .filter(Boolean)
            .join(" ")}
          onAnimationEnd={() => setIsClearSpinning(false)}
        >
          <ClearIcon />
        </span>
      ),
      iconPosition: "left" as const,
      preventFocusOnPress: true,
      onPress: handleClear,
    },
  ] as const;

  const fullNameError = getVisibleFieldError(errors.fullName?.message, {
    isTouched: !!touchedFields.fullName,
    isSubmitted,
  });
  const fullNameState = getContactFieldState(
    "fullName",
    values.fullName,
    fullNameError,
    !!touchedFields.fullName,
  );

  const emailError = getVisibleFieldError(errors.email?.message, {
    isTouched: !!touchedFields.email,
    isSubmitted,
  });

  const emailState = getContactFieldState(
    "email",
    values.email,
    emailError,
    !!touchedFields.email,
  );

  const messageError = getVisibleFieldError(errors.message?.message, {
    isTouched: !!touchedFields.message,
    isSubmitted,
  });
  const messageState = getContactFieldState(
    "message",
    values.message,
    messageError,
    !!touchedFields.message,
  );

  return (
    <Form
      ref={formRef}
      className={styles.contact__form}
      onSubmit={submit}
      validationBehavior="aria"
    >
      <p className={styles.contact__honeypot} aria-hidden="true">
        <label>
          Do not fill this out
          <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <ContactField
        name="fullName"
        state={fullNameState}
        trailing={
          fullNameState === "valid-blurred" ? (
            <span className={styles["contact__field-check"]} aria-hidden="true">
              <CheckIcon />
            </span>
          ) : null
        }
      >
        <Controller
          name="fullName"
          control={control}
          render={({ field }) => (
            <TextField
              name={field.name}
              autoComplete="name"
              isRequired
              isDisabled={isSubmitting}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={fullNameState === "invalid"}
              className={styles["contact__field-control"]}
            >
              <ContactFieldLabel>Full name</ContactFieldLabel>
              <Input
                className={styles.contact__input}
                placeholder="Mohamed Oulahguine"
              />
              <FieldError className={styles["contact__field-error"]}>
                {formatErrorMessage(fullNameError)}
              </FieldError>
            </TextField>
          )}
        />
      </ContactField>

      <ContactField
        name="email"
        state={emailState}
        trailing={
          emailState === "valid-blurred" ? (
            <span className={styles["contact__field-check"]} aria-hidden="true">
              <CheckIcon />
            </span>
          ) : null
        }
      >
        <Controller
          name="email"
          control={control}
          render={({ field }) => (
            <TextField
              name={field.name}
              type="email"
              autoComplete="email"
              isRequired
              isDisabled={isSubmitting}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={emailState === "invalid"}
              className={styles["contact__field-control"]}
            >
              <ContactFieldLabel>Email</ContactFieldLabel>
              <Input
                className={styles.contact__input}
                placeholder="hello@mohamedoulahguine.com"
              />
              <FieldError className={styles["contact__field-error"]}>
                {formatErrorMessage(emailError)}
              </FieldError>
            </TextField>
          )}
        />
      </ContactField>

      <ContactField
        name="message"
        multiline
        state={messageState}
        trailing={
          <>
            {messageState === "valid-blurred" ? (
              <span
                className={styles["contact__field-check"]}
                aria-hidden="true"
              >
                <CheckIcon />
              </span>
            ) : null}
            <span className={styles["contact__field-count"]} aria-live="polite">
              {values.message.length < MESSAGE_MIN_LENGTH
                ? `${values.message.length}/${MESSAGE_MIN_LENGTH}`
                : values.message.length}
            </span>
          </>
        }
      >
        <Controller
          name="message"
          control={control}
          render={({ field }) => (
            <TextField
              name={field.name}
              isRequired
              isDisabled={isSubmitting}
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              isInvalid={messageState === "invalid"}
              className={styles["contact__field-control"]}
              minLength={MESSAGE_MIN_LENGTH}
            >
              <ContactFieldLabel>Message</ContactFieldLabel>
              <TextArea
                className={styles.contact__textarea}
                placeholder="Thanks for taking the time to explore my work. I'd be glad to hear from you."
              />
              <FieldError className={styles["contact__field-error"]}>
                {formatErrorMessage(messageError)}
              </FieldError>
            </TextField>
          )}
        />
      </ContactField>

      <div className={styles.contact__actions}>
        {formActions.map((action) => (
          <Button
            key={action.key}
            type={action.type}
            variant="plain"
            fullWidth
            className={action.className}
            icon={action.icon}
            iconPosition={action.iconPosition}
            label={action.label}
            isDisabled={isSubmitting}
            preventFocusOnPress={action.preventFocusOnPress}
            onPress={action.onPress}
          />
        ))}
      </div>
    </Form>
  );
}
