import { SyntheticEvent, useCallback, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Alert,
  Avatar,
  Badge,
  Box,
  Breadcrumbs,
  Button,
  FilledInput,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  PopoverVirtualElement,
  Select,
  SelectProps,
  Tooltip,
  Typography,
} from "@mui/material";
import { Grid } from "@mui/material";
import { GridColDef, GridRowSelectionModel, GridRowSpacingParams } from "@mui/x-data-grid";
import {
  ColumnsPanelTrigger,
  DataGrid,
  ExportCsv,
  ExportPrint,
  FilterPanelTrigger,
  GridRenderCellParams,
  QuickFilter,
  QuickFilterClear,
  QuickFilterControl,
  Toolbar,
} from "@mui/x-data-grid";

import { DataGridPaginationFullPage } from "@/components/data-grid/data-grid-pagination";
import { useFirestoreRealtime } from "@/hooks/firestore/useFirestoreRealtime";
import NiArrowDown from "@/icons/nexture/ni-arrow-down";
import NiArrowInDown from "@/icons/nexture/ni-arrow-in-down";
import NiArrowUp from "@/icons/nexture/ni-arrow-up";
import NiBinEmpty from "@/icons/nexture/ni-bin-empty";
import NiCheckSquare from "@/icons/nexture/ni-check-square";
import NiChevronDownSmall from "@/icons/nexture/ni-chevron-down-small";
import NiChevronLeftRightSmall from "@/icons/nexture/ni-chevron-left-right-small";
import NiChevronRightSmall from "@/icons/nexture/ni-chevron-right-small";
import NiCols from "@/icons/nexture/ni-cols";
import NiCross from "@/icons/nexture/ni-cross";
import NiCrossSquare from "@/icons/nexture/ni-cross-square";
import NiEllipsisVertical from "@/icons/nexture/ni-ellipsis-vertical";
import NiFilter from "@/icons/nexture/ni-filter";
import NiFilterPlus from "@/icons/nexture/ni-filter-plus";
import NiPenSquare from "@/icons/nexture/ni-pen-square";
import NiPrinter from "@/icons/nexture/ni-printer";
import NiSearch from "@/icons/nexture/ni-search";
import NiServer from "@/icons/nexture/ni-server";
import NiShield from "@/icons/nexture/ni-shield";
import { cn } from "@/lib/utils";

// Firestore user document structure
interface UserRecord {
  authUid?: string;
  firstname?: string;
  lastname?: string;
  username?: string;
  role?: string;
  status?: string;
  createdAt?:
    | {
        toDate: () => Date;
      }
    | Date
    | string;
  createdBy?: string;
}

// DataGrid row structure
interface UserRow {
  id: string;
  authUid: string;
  firstname: string;
  lastname: string;
  fullname: string;
  username: string;
  role: string;
  status: string;
  createdAt: Date | null;
}

export default function Page() {
  const [rowSelectionModel, setRowSelectionModel] = useState<GridRowSelectionModel>({
    type: "include",
    ids: new Set(),
  });

  // Retrieve all users from Firestore in realtime
  const { data: users, loading, error } = useFirestoreRealtime<UserRecord>("users");

  // Convert Firestore documents into DataGrid rows
  const rows = useMemo<UserRow[]>(() => {
    return users.map((user) => {
      const firstname = user.firstname ?? "";
      const lastname = user.lastname ?? "";

      let createdAt: Date | null = null;

      if (user.createdAt) {
        if (
          typeof user.createdAt === "object" &&
          "toDate" in user.createdAt &&
          typeof user.createdAt.toDate === "function"
        ) {
          createdAt = user.createdAt.toDate();
        } else {
          const parsedDate = new Date(user.createdAt as string | Date);

          if (!Number.isNaN(parsedDate.getTime())) {
            createdAt = parsedDate;
          }
        }
      }

      return {
        id: user.id,
        authUid: user.authUid ?? "",
        firstname,
        lastname,
        fullname: `${firstname} ${lastname}`.trim() || user.username || "N/A",
        username: user.username ?? "",
        role: user.role ?? "user",
        status: user.status ?? "unknown",
        createdAt,
      };
    });
  }, [users]);

  const getRowSpacing = useCallback((params: GridRowSpacingParams) => {
    return {
      top: params.isFirstVisible ? 0 : 5,
      bottom: 5,
    };
  }, []);

  // DataGrid columns
  const columns: GridColDef<UserRow>[] = [
    {
      field: "id",
      headerName: "Document ID",
      width: 240,
      type: "string",
      filterable: false,
    },
    {
      field: "fullname",
      headerName: "Full Name",
      minWidth: 240,
      flex: 1,
      editable: false,
      renderCell: (params) => (
        <Box className="flex h-full items-center gap-2">
          <Avatar className="bg-primary/80" alt={params.value}>
            {params.row.firstname?.charAt(0).toUpperCase() || params.row.username?.charAt(0).toUpperCase() || "U"}
          </Avatar>

          <Typography variant="body1" component="div">
            {params.value}
          </Typography>
        </Box>
      ),
    },
    {
      field: "username",
      headerName: "Username",
      minWidth: 160,
      flex: 1,
      type: "string",
    },
    {
      field: "role",
      headerName: "Role",
      width: 140,
      type: "singleSelect",
      valueOptions: ["admin", "user"],
      editable: false,
      renderCell: (params: GridRenderCellParams<any, string>) => {
        const value = params.value;
        if (value === "admin") {
          return (
            <Box className="flex h-full flex-row items-center gap-1.5">
              <NiShield className="text-secondary" />
              <Typography>{value}</Typography>
            </Box>
          );
        } else {
          return (
            <Box className="flex h-full flex-row items-center gap-1.5">
              <NiServer className="text-accent-4" />
              <Typography>{value}</Typography>
            </Box>
          );
        }
      },
    },
    {
      field: "status",
      headerName: "Status",
      width: 140,
      type: "singleSelect",
      valueOptions: ["active", "inactive"],
      editable: false,
      renderCell: (params) => {
        const value = params.value?.toLowerCase();

        if (value === "active") {
          return (
            <Button
              className="pointer-events-none self-center"
              size="tiny"
              color="success"
              variant="pastel"
              startIcon={<NiCheckSquare size="tiny" />}
            >
              Active
            </Button>
          );
        }

        return (
          <Button
            className="pointer-events-none self-center"
            size="tiny"
            color="error"
            variant="pastel"
            startIcon={<NiCrossSquare size="tiny" />}
          >
            {value === "inactive" ? "Inactive" : "Unknown"}
          </Button>
        );
      },
    },
    {
      field: "createdAt",
      headerName: "Date Registered",
      align: "left",
      headerAlign: "left",
      width: 200,
      type: "dateTime",
      editable: false,
      valueFormatter: (value: Date | null) => (value instanceof Date ? value.toLocaleString() : "N/A"),
      renderCell: (params) => {
        const date = params.row.createdAt;

        return (
          <Typography variant="body2" component="div">
            {date instanceof Date ? date.toLocaleString() : "N/A"}
          </Typography>
        );
      },
      // field: "createdAt",
      // headerName: "Date",
      // align: "left",
      // headerAlign: "left",
      // width: 200,
      // type: "dateTime",
      // renderCell: (params: GridRenderCellParams<any, Date>) => {
      //   const value = params.value;
      //   if (value) {
      //     const diff = dayjs(value).diff(dayjs());
      //     return capitalize(dayjs.duration(diff, "milliseconds").humanize(true));
      //   } else {
      //     <Box></Box>;
      //   }
      // },
      // filterOperators: getGridDateOperators(false).map((item) => ({
      //   ...item,
      //   InputComponent: DataGridDateTimeFilter,
      // })),
      // editable: false,
    },
  ];

  // Custom DataGrid toolbar
  function CustomToolbar() {
    const [anchorElExport, setAnchorElExport] = useState<EventTarget | Element | PopoverVirtualElement | null>(null);

    const openExport = Boolean(anchorElExport);

    const handleClickExport = (event: Event | SyntheticEvent) => {
      setAnchorElExport(event.currentTarget);
    };

    const handleCloseExport = () => {
      setAnchorElExport(null);
    };

    const [anchorElSelection, setAnchorElSelection] = useState<EventTarget | Element | PopoverVirtualElement | null>(
      null,
    );

    const openSelection = Boolean(anchorElSelection);

    const handleClickSelection = (event: Event | SyntheticEvent) => {
      setAnchorElSelection(event.currentTarget);
    };

    const handleCloseSelection = () => {
      setAnchorElSelection(null);
    };

    return (
      <Toolbar className="min-h-auto border-none">
        <Grid container spacing={5} className="mb-4 w-full">
          <Grid container spacing={2.5} className="w-full" size={12}>
            <Grid size={{ md: "grow", xs: 12 }}>
              <Typography variant="h1" component="h1" className="mb-0">
                User Lists
              </Typography>

              <Breadcrumbs>
                <Link color="inherit" to="#">
                  Administrative
                </Link>

                <Link color="inherit" to="#">
                  User Management
                </Link>

                <Typography variant="body2">User Lists</Typography>
              </Breadcrumbs>
            </Grid>

            <Grid size={{ xs: 12, md: "auto" }} className="flex flex-row items-start gap-2">
              {rowSelectionModel.ids.size > 0 && (
                <>
                  <Tooltip title="Selection">
                    <Button
                      className="surface-standard"
                      size="medium"
                      color="grey"
                      variant="surface"
                      onClick={handleClickSelection}
                      endIcon={
                        <NiChevronRightSmall
                          size="medium"
                          className={cn(
                            "transition-transform rtl:rotate-180",
                            openSelection && "rotate-90 rtl:rotate-90",
                          )}
                        />
                      }
                    >
                      {rowSelectionModel.ids.size > 1
                        ? `${rowSelectionModel.ids.size} Items`
                        : `${rowSelectionModel.ids.size} Item`}
                    </Button>
                  </Tooltip>

                  <Menu
                    anchorOrigin={{
                      vertical: "bottom",
                      horizontal: "right",
                    }}
                    transformOrigin={{
                      vertical: "top",
                      horizontal: "right",
                    }}
                    anchorEl={anchorElSelection as Element}
                    open={openSelection}
                    onClose={handleCloseSelection}
                    className="mt-1"
                  >
                    <MenuItem onClick={handleCloseSelection}>
                      <ListItemIcon>
                        <NiPenSquare size="medium" />
                      </ListItemIcon>
                      <ListItemText>Edit</ListItemText>
                    </MenuItem>

                    <MenuItem onClick={handleCloseSelection}>
                      <ListItemIcon>
                        <NiCrossSquare size="medium" />
                      </ListItemIcon>
                      <ListItemText>Delete</ListItemText>
                    </MenuItem>
                  </Menu>
                </>
              )}

              <Tooltip title="Columns">
                <ColumnsPanelTrigger
                  render={(props) => (
                    <Button
                      {...props}
                      className="icon-only surface-standard"
                      size="medium"
                      color="grey"
                      variant="surface"
                    >
                      <NiCols size="medium" />
                    </Button>
                  )}
                />
              </Tooltip>

              <Tooltip title="Filters">
                <FilterPanelTrigger
                  render={(props, state) => (
                    <Button
                      {...props}
                      className="icon-only surface-standard"
                      size="medium"
                      color="grey"
                      variant="surface"
                    >
                      <Badge badgeContent={state.filterCount} color="primary" variant="dot">
                        <NiFilter size="medium" />
                      </Badge>
                    </Button>
                  )}
                />
              </Tooltip>

              <Tooltip title="Export">
                <Button
                  className="icon-only surface-standard"
                  size="medium"
                  color="grey"
                  variant="surface"
                  onClick={handleClickExport}
                >
                  <NiArrowInDown size="medium" />
                </Button>
              </Tooltip>

              <Menu
                anchorOrigin={{
                  vertical: "bottom",
                  horizontal: "right",
                }}
                transformOrigin={{
                  vertical: "top",
                  horizontal: "right",
                }}
                anchorEl={anchorElExport as Element}
                open={openExport}
                onClose={handleCloseExport}
                className="mt-1"
              >
                <ExportPrint
                  render={
                    <MenuItem>
                      <ListItemIcon>
                        <NiPrinter size="medium" />
                      </ListItemIcon>
                      <ListItemText>Print</ListItemText>
                    </MenuItem>
                  }
                  onClick={handleCloseExport}
                />

                <ExportCsv
                  render={
                    <MenuItem>
                      <ListItemIcon>
                        <NiArrowInDown size="medium" />
                      </ListItemIcon>
                      <ListItemText>Export CSV</ListItemText>
                    </MenuItem>
                  }
                  onClick={handleCloseExport}
                />
              </Menu>

              {/* <Tooltip title="Add User">
                <Button
                  className="surface-standard"
                  size="medium"
                  color="grey"
                  variant="surface"
                  startIcon={<NiPlus size="medium" />}
                >
                  Add User
                </Button>
              </Tooltip> */}
            </Grid>
          </Grid>

          <Grid container spacing={5} className="w-full" size={12}>
            <FormControl variant="filled" size="medium" className="surface mb-0 flex-1">
              <InputLabel>Search</InputLabel>

              <QuickFilter
                render={() => (
                  <QuickFilterControl
                    render={({ ref, ...controlProps }, state) => (
                      <FilledInput
                        {...controlProps}
                        inputRef={ref}
                        endAdornment={
                          <>
                            <InputAdornment position="end" className={cn(state.value === "" && "hidden")}>
                              <QuickFilterClear edge="end">
                                <NiCross size="medium" className="text-text-disabled" />
                              </QuickFilterClear>
                            </InputAdornment>

                            <InputAdornment position="end" className={cn(state.value !== "" && "hidden")}>
                              <IconButton edge="end">
                                <NiSearch size="medium" className="text-text-disabled" />
                              </IconButton>
                            </InputAdornment>
                          </>
                        }
                      />
                    )}
                  />
                )}
              />
            </FormControl>
          </Grid>
        </Grid>
      </Toolbar>
    );
  }

  return (
    <Grid container spacing={5}>
      <Grid size={12}>
        {error && (
          <Alert severity="error" className="mb-3">
            Failed to load users: {error}
          </Alert>
        )}

        <DataGrid
          rows={rows}
          columns={columns}
          loading={loading}
          initialState={{
            columns: {
              columnVisibilityModel: {
                id: false,
              },
            },
            pagination: {
              paginationModel: {
                pageSize: 10,
              },
            },
          }}
          getRowSpacing={getRowSpacing}
          rowHeight={68}
          columnHeaderHeight={32}
          checkboxSelection
          disableRowSelectionOnClick
          pageSizeOptions={[10, 25, 50]}
          className="full-page border-none"
          pagination
          slotProps={{
            panel: {
              className: "mt-1!",
            },
            main: {
              className: "min-h-[815px]! overflow-visible",
            },
          }}
          slots={{
            basePagination: DataGridPaginationFullPage,

            columnSortedDescendingIcon: () => <NiArrowDown size="small" />,

            columnSortedAscendingIcon: () => <NiArrowUp size="small" />,

            columnFilteredIcon: () => <NiFilterPlus size="small" />,

            columnReorderIcon: () => <NiChevronLeftRightSmall size="small" />,

            columnMenuIcon: () => <NiEllipsisVertical size="small" />,

            columnMenuSortAscendingIcon: NiArrowUp,
            columnMenuSortDescendingIcon: NiArrowDown,
            columnMenuFilterIcon: NiFilter,
            columnMenuHideIcon: NiCross,
            columnMenuClearIcon: NiBinEmpty,
            columnMenuManageColumnsIcon: NiCols,
            filterPanelDeleteIcon: NiCross,
            filterPanelRemoveAllIcon: NiBinEmpty,

            baseSelect: (props: any) => {
              const propsCasted = props as SelectProps;

              return (
                <FormControl size="small" variant="outlined">
                  <InputLabel>{props.label}</InputLabel>
                  <Select {...propsCasted} IconComponent={NiChevronDownSmall} MenuProps={{ className: "outlined" }} />
                </FormControl>
              );
            },

            quickFilterIcon: () => <NiSearch size="medium" />,

            quickFilterClearIcon: () => <NiCross size="medium" />,

            baseButton: (props) => <Button {...props} variant="pastel" color="grey" />,

            moreActionsIcon: () => <NiEllipsisVertical size="medium" />,

            toolbar: CustomToolbar,
          }}
          rowSelectionModel={rowSelectionModel}
          onRowSelectionModelChange={(newSelectionModel) => {
            setRowSelectionModel(newSelectionModel);
          }}
          hideFooterSelectedRowCount
          showToolbar
        />
      </Grid>
    </Grid>
  );
}
