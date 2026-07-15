import { IosShareOutlined } from "@mui/icons-material";
import { Typography } from "@mui/material";

const InstallWebAppOnMacOs: React.FC = () => {
  return (
    <>
      <Typography variant="body1" sx={{ textAlign: "center" }}>
        Install this app on your Mac and enjoy the native application
        functionality.
      </Typography>
      <br />
      <Typography variant="body1" sx={{ textAlign: "center" }}>
        From
        <span className="bold"> Safari </span> browser, <br />
        simply tap the <IosShareOutlined color="primary" /> icon and then
        <br />
        <Typography
          component="span"
          variant="button"
          color="primary"
          sx={{ textTransform: "capitalize" }}
        >
          &quot;Add to Dock&quot;
        </Typography>
      </Typography>
    </>
  );
};

export default InstallWebAppOnMacOs;
