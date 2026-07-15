import { InstallDesktopOutlined } from "@mui/icons-material";
import { Typography } from "@mui/material";

const InstallWebAppOnWindows: React.FC = () => {
  return (
    <>
      <Typography variant="body1" sx={{ textAlign: "center" }}>
        Install this app on your Windows computer and enjoy the desktop
        application functionality.
      </Typography>
      <br />
      <Typography variant="body1" sx={{ textAlign: "center" }}>
        From
        <span className="bold"> Chrome </span> browser, at the top next to the
        URL, <br />
        simply click the <InstallDesktopOutlined color="primary" /> icon and then{" "}
        <Typography
          component="span"
          variant="button"
          color="primary"
          sx={{ textTransform: "capitalize" }}
        >
          &quot;Install&quot;
        </Typography>
      </Typography>
    </>
  );
};

export default InstallWebAppOnWindows;
