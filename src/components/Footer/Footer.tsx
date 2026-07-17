import { Box, Container, Divider, Link, Stack, Typography } from "@mui/material";
import Logo, { LogoComponentEnum } from "../Logo";

import { routes } from "@/src/lib/application/routes";

const footerLinks = [
  { label: "Home", href: routes.main },
  { label: "About", href: routes.about },
  { label: "Contact", href: routes.contact },
  { label: "Privacy Policy", href: routes.privacyPolicy },
  { label: "Terms", href: routes.termsAndConditions },
];

const Footer = () => {
  return (
    <Container className="footer" disableGutters>
      <Divider />
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: "center",
          justifyContent: "space-between",
          gap: 2,
          py: 3,
        }}
      >
        <Stack direction="row" spacing={2} sx={{
          alignItems: "center"
        }}>
          <Logo component={LogoComponentEnum.ANCHOR} style={{ width: "20px" }} />
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              variant="body2"
              sx={{
                color: "text.secondary"
              }}
            >
              {link.label}
            </Link>
          ))}
        </Stack>

        <Typography variant="caption" sx={{
          color: "text.secondary"
        }}>
          {"\u00A9 "}
          {new Date().getFullYear()} Next.js API Boilerplate
        </Typography>
      </Box>
    </Container>
  );
};

export default Footer;
