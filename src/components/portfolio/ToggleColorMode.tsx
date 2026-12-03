import IconButton from "@mui/material/IconButton";
import ModeNightRoundedIcon from "@mui/icons-material/ModeNightRounded";
import { PaletteMode } from "@mui/material";
import WbSunnyRoundedIcon from "@mui/icons-material/WbSunnyRounded";
import { trackEvent } from "@/src/lib/analytics/track";

interface ToggleColorModeProps {
  mode?: PaletteMode;
  toggleColorMode?: () => void;
}

const ToggleColorMode = ({ mode, toggleColorMode }: ToggleColorModeProps) => {
  const handleClick = () => {
    trackEvent("theme_toggle", {
      from_theme: mode,
      to_theme: mode === "dark" ? "light" : "dark",
    });
    toggleColorMode?.();
  };

  return (
    <IconButton
      onClick={handleClick}
      aria-label="Theme toggle button"
      sx={{
        color: "text.secondary",
        "&:hover": { color: "text.primary" },
      }}
    >
      {mode === "dark" ? (
        <WbSunnyRoundedIcon fontSize="small" />
      ) : (
        <ModeNightRoundedIcon fontSize="small" />
      )}
    </IconButton>
  );
};

export default ToggleColorMode;
