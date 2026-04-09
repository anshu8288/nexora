// Constants for the application
export const APP_CONFIG = {
  TITLE: "Nexora Management Software",
  API_ENDPOINT: "/api/node_discovery",
  DISCOVERY_REQUEST_BODY: {
    broadcast_ip: "255.255.255.255",
    port: 9999,
    timeout: 2,
    message: "Discovery-Hello",
  },
  SCAN_BUTTON_TEXT: "Scan",
  LOADING_TEXT: "Loading...",
  ERROR_TEXT: "Failed to fetch data. Please try again.",
  BACK_BUTTON_TEXT: "Home",
  RESET_BUTTON_TEXT: "Reset",
  UPDATE_BUTTON_TEXT: "Update",
  NUMBER_OF_COUNTERS: 100,
};

export const ROUTES = {
  HOME: "home",
  LIST: "list",
};

// Color scheme
export const COLORS = {
  PRIMARY: "#007bff",
  DANGER: "#dc3545",
  SUCCESS: "#28a745",
  SECONDARY: "#6c757d",
  TITLE: "#f06292",
  TEXT_PRIMARY: "#333",
  TEXT_SECONDARY: "#666",
  TEXT_MUTED: "#555",
  BACKGROUND: "#f5f5f5",
  WHITE: "white",
  LIGHT_BLUE: "#e3f2fd",
  LIGHT_GRAY: "#f8f9fa",
};

// Common flex layouts
export const FLEX_LAYOUTS = {
  centerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  centerColumn: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  spaceBetween: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
};

export const STYLES = {
  container: {
    height: "100vh",
    padding: "10px",
    position: "relative",
    fontFamily: "Arial, sans-serif",
    backgroundColor: COLORS.BACKGROUND,
    boxSizing: "border-box",
    overflow: "hidden",
  },
  listPageContainer: {
    display: "flex",
    gap: "20px",
    minHeight: "calc(100vh - 140px)",
    marginTop: "20px",
  },
  header: {
    textAlign: "center",
    color: COLORS.TITLE,
    marginBottom: "40px",
    fontSize: "2.5rem",
    fontWeight: "bold",
  },
  scanButton: {
    position: "fixed",
    bottom: "80px",
    right: "30px",
    padding: "15px 30px",
    fontSize: "16px",
    backgroundColor: COLORS.PRIMARY,
    color: COLORS.WHITE,
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
    transition: "all 0.3s ease",
  },
  listContainer: {
    flex: "1",
    padding: "20px",
    backgroundColor: COLORS.WHITE,
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  listItem: {
    backgroundColor: COLORS.WHITE,
    margin: "10px 0",
    padding: "15px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    cursor: "pointer",
    transition: "all 0.3s ease",
  },
  listItemHover: {
    backgroundColor: COLORS.LIGHT_GRAY,
    transform: "translateY(-2px)",
    boxShadow: "0 4px 8px rgba(0,0,0,0.15)",
  },
  detailsPanel: {
    width: "400px",
    padding: "20px",
    backgroundColor: COLORS.WHITE,
    borderLeft: `2px solid ${COLORS.PRIMARY}`,
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
    height: "fit-content",
    position: "sticky",
    top: "20px",
  },
  detailsHeader: {
    color: COLORS.PRIMARY,
    borderBottom: `2px solid ${COLORS.PRIMARY}`,
    paddingBottom: "10px",
    marginBottom: "20px",
  },
  detailsItem: {
    backgroundColor: COLORS.LIGHT_GRAY,
    margin: "8px 0",
    padding: "12px",
    borderRadius: "6px",
    borderLeft: `4px solid ${COLORS.PRIMARY}`,
  },
  buttonGroup: {
    marginTop: "20px",
    display: "flex",
    gap: "10px",
  },
  loading: {
    ...FLEX_LAYOUTS.centerRow,
    textAlign: "center",
    fontSize: "18px",
    color: COLORS.TEXT_SECONDARY,
    padding: "20px",
  },
  error: {
    textAlign: "center",
    fontSize: "18px",
    color: COLORS.DANGER,
    padding: "20px",
  },
};

export const DISCOVERY_DATA = {
  alive: [
    {
      ip: "192.168.100.100",
      port: 9999,
      mac: "00:1A:2B:3C:4D:5E",
      hostname: "device-1",
      status: "alive",
      message: "RDMA",
    },
    {
      ip: "192.168.100.103",
      port: 9999,
      mac: "00:1A:2B:3C:4D:5E",
      hostname: "device-2",
      status: "alive",
      message: "GNIC",
    },
  ],
};

// Counter definitions for devices (reduced sample size)
export const COUNTER_DEFINITIONS = {
  RDMA: [
    {
      counter_type: "qp_operations",
      stats: [
        { name: "qp_created", min: 50, max: 500 },
        { name: "qp_destroyed", min: 30, max: 400 },
        { name: "qp_errors", min: 1, max: 20 },
      ],
    },
    {
      counter_type: "mr_management",
      stats: [
        { name: "mr_registered", min: 80, max: 300 },
        { name: "mr_deregistered", min: 60, max: 250 },
      ],
    },
  ],
  GNIC: [
    {
      counter_type: "packet_statistics",
      stats: [
        { name: "packets_sent", min: 1000, max: 5000 },
        { name: "packets_received", min: 950, max: 4800 },
        { name: "packets_dropped", min: 0, max: 50 },
      ],
    },
    {
      counter_type: "byte_transfer",
      stats: [
        { name: "tx_bytes", min: 5000000, max: 50000000 },
        { name: "rx_bytes", min: 4800000, max: 48000000 },
      ],
    },
  ],
};

export const NUMBER_OF_COUNTERS = 10;
