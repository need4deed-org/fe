import { Button } from "../Button";

interface CheckButtonProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function CheckButton({ label, onChange, checked }: CheckButtonProps) {
  return <Button inline onClick={() => onChange(!checked)} label={label} aria={{ pressed: checked }} />;
}

export default CheckButton;
