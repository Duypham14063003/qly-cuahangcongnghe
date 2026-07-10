import { NumberInput, SimpleForm, TextInput } from "react-admin";

import { appFieldSx, appMultilineFieldSx, appSimpleFormSx } from "../app/formStyles";

export function AppTextInput(props: React.ComponentProps<typeof TextInput>) {
  const multilineSx = props.multiline ? appMultilineFieldSx : appFieldSx;
  return (
    <TextInput
      variant="filled"
      fullWidth
      helperText={props.helperText ?? false}
      {...props}
      sx={{ ...multilineSx, ...(props.sx || {}) }}
      InputLabelProps={{
        shrink: true,
        ...(props.InputLabelProps || {}),
      }}
    />
  );
}

export function AppNumberInput(props: React.ComponentProps<typeof NumberInput>) {
  return (
    <NumberInput
      variant="filled"
      fullWidth
      helperText={props.helperText ?? false}
      {...props}
      sx={{ ...appFieldSx, ...(props.sx || {}) }}
      InputLabelProps={{
        shrink: true,
        ...(props.InputLabelProps || {}),
      }}
    />
  );
}

export function AppSimpleForm(props: React.ComponentProps<typeof SimpleForm>) {
  return <SimpleForm {...props} sx={{ ...appSimpleFormSx, ...(props.sx || {}) }} />;
}
