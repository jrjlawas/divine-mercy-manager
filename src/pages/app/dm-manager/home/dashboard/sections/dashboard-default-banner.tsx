import { Box, Card, CardContent, Typography } from "@mui/material";

import IllustrationConfigure from "@/icons/illustrations/illustration-configure";

export default function DashboardDefaultBanner() {
  return (
    <>
      <Typography variant="h6" component="h6" className="mb-3"></Typography>

      <Card>
        <CardContent className="flex h-full flex-col items-start justify-between">
          <Box className="flex w-full flex-col md:flex-row">
            <Box className="w-full md:w-6/12 xl:w-8/12">
              <Typography variant="h4" component="h4" className="card-title">
                Divine Mercy Manager
              </Typography>
              <Typography
                variant="body1"
                component="p"
                className="text-text-secondary text-center md:text-start xl:max-w-md"
              >
                Welcome to our Divine Mercy Manager, a centralized platform designed to strengthen our church community
                and simplify daily operations. Through technology, we aim to better manage our members, ministries,
                activities, and resources while staying focused on our mission of serving God, nurturing faith, and
                building a stronger community.
              </Typography>
            </Box>
            <Box className="flex w-full justify-center md:w-6/12 md:justify-end xl:w-4/12">
              <IllustrationConfigure className="text-primary h-64 w-full max-w-xs object-contain" />
            </Box>
          </Box>
          {/* <Box className="flex flex-row gap-1">
            <Button
              className="mx-auto md:mx-0"
              size="medium"
              color="primary"
              variant="contained"
              startIcon={<NiPalette size={"medium"} />}
              onClick={handleConfigureButtonClick}
            >
              Configure
            </Button>

            <Button
              className="mx-auto md:mx-0"
              size="medium"
              color="primary"
              variant="pastel"
              startIcon={<NiBasket size={"medium"} />}
              to={LINKS.purchase}
              target="_blank"
              component={Link}
            >
              Buy
            </Button>
          </Box> */}
        </CardContent>
      </Card>
    </>
  );
}
