import { TextField, type TextFieldProps } from "@mui/material";

export type InputProps = Omit<TextFieldProps, "variant"> & {
    errorMessage?: string;
    InputLabelProps?: Record<string, any>;
    inputProps?: Record<string, any>;
};

export function Input({ errorMessage, ...props }: InputProps) {
    return (
        <TextField
            fullWidth
            margin="normal"
            variant="outlined"
            {...props}
            error={!!errorMessage || props.error}
            helperText={errorMessage || props.helperText}
        />
    );
}