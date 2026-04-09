import React, { useState } from "react";
import {
  APP_CONFIG,
  ROUTES,
  STYLES,
  COLORS,
  FLEX_LAYOUTS,
} from "./constant";
import catalinaLogo from "./assets/catalina_logo.png";

// Add CSS animation for spinner and reset body margins
if (!document.querySelector("#spinner-styles")) {
  const style = document.createElement("style");
  style.id = "spinner-styles";
  style.textContent = `
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    html, body {
      height: 100%;
      overflow: hidden;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
}

// Reusable Components
const Loader = ({ size = "small", color = COLORS.PRIMARY }) => (
  <div
    style={{
      display: "inline-block",
      width: size === "large" ? "24px" : "16px",
      height: size === "large" ? "24px" : "16px",
      border: size === "large" ? "3px solid #f3f3f3" : "2px solid #f3f3f3",
      borderTop: size === "large" ? `3px solid ${color}` : `2px solid ${color}`,
      borderRadius: "50%",
      animation: "spin 1s linear infinite",
      marginRight: size === "large" ? "10px" : "8px",
    }}
  />
);

const LoadingContainer = ({
  text = APP_CONFIG.LOADING_TEXT,
  size = "small",
}) => (
  <div
    style={{
      ...STYLES.loading,
      ...FLEX_LAYOUTS.centerRow,
      ...(size === "large" && { marginTop: "50px" }),
    }}
  >
    <Loader size={size} />
    {text}
  </div>
);

const ErrorContainer = ({ message = APP_CONFIG.ERROR_TEXT }) => (
  <div style={STYLES.error}>{message}</div>
);

const NAVBAR_HEIGHT = "100px";

const Navbar = () => (
  <header
    style={{
      height: NAVBAR_HEIGHT,
      backgroundColor: COLORS.WHITE,
      borderBottom: `1px solid ${COLORS.LIGHT_GRAY}`,
      display: "flex",
      alignItems: "center",
      padding: "0 20px",
      boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
      position: "sticky",
      top: 0,
      zIndex: 1000,
    }}
  >
    <img
      src={catalinaLogo}
      alt="Catalina logo"
      style={{
        height: "80px",
        width: "auto",
        objectFit: "fill",
      }}
    />
  </header>
);

const Button = ({
  variant = "primary",
  loading = false,
  children,
  onClick,
  ...props
}) => {
  const getButtonColor = () => {
    switch (variant) {
      case "danger":
        return COLORS.DANGER;
      case "success":
        return COLORS.SUCCESS;
      case "secondary":
        return COLORS.SECONDARY;
      default:
        return COLORS.PRIMARY;
    }
  };

  return (
    <button
      style={{
        padding: "10px 20px",
        backgroundColor: getButtonColor(),
        color: COLORS.WHITE,
        border: "none",
        borderRadius: "5px",
        cursor: "pointer",
        fontSize: "14px",
        ...FLEX_LAYOUTS.centerRow,
        transition: "all 0.3s ease",
      }}
      onClick={onClick}
      disabled={loading}
      {...props}
    >
      {loading ? (
        <>
          <Loader color={COLORS.WHITE} />
          {APP_CONFIG.LOADING_TEXT}
        </>
      ) : (
        children
      )}
    </button>
  );
};

function App() {
  const [currentRoute, setCurrentRoute] = useState(ROUTES.HOME);
  const [data, setData] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [activeAction, setActiveAction] = useState(null);
  const [selectedItemDetails, setSelectedItemDetails] = useState(null);
  const [actionResponse, setActionResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [error, setError] = useState(null);
  const [detailsError, setDetailsError] = useState(null);
  const [hoveredButton, setHoveredButton] = useState(false);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [resetting, setResetting] = useState(false);

  // Generic fetch function to reduce duplication
  const fetchData = async (
    url,
    setLoadingState,
    setErrorState,
    successCallback,
    options = {}
  ) => {
    setLoadingState(true);
    setErrorState(null);
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error("Network response was not ok");
      const result = await response.json();
      successCallback(result);
    } catch (err) {
      setErrorState(err.message);
    } finally {
      setLoadingState(false);
    }
  };

  // Fetch posts data
  const handleScan = () => {
    fetchData(APP_CONFIG.API_ENDPOINT, setLoading, setError, (result) => {
      const normalizedData = {
        alive: Array.isArray(result?.alive) ? result.alive : [],
      };

      setData(normalizedData);
      setCurrentRoute(ROUTES.LIST);
    }, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(APP_CONFIG.DISCOVERY_REQUEST_BODY),
    });
  };

  // Fetch item details
  const fetchItemDetails = (itemIp) => {
    setLoadingDetails(true);
    setDetailsError(null);

    fetchData(
      `/api/debug_diagnosis/rdma/get_stats/${encodeURIComponent(itemIp)}`,
      setLoadingDetails,
      setDetailsError,
      (result) => {
        setSelectedItemDetails({
          abi_name: result?.abi_name || "Unknown ABI",
          function_name: result?.function_name || "Unknown Function",
          result: Array.isArray(result?.result) ? result.result : [],
        });
      },
      {
        method: "GET",
      }
    );
  };

  // Event handlers
  const handleStatsClick = (item) => {
    setSelectedItem(item);
    setActiveAction("stats");
    setActionResponse(null);
    setSelectedItemDetails(null);
    fetchItemDetails(item.ip);
  };

  const fetchTracePayload = async (itemIp, actionType) => {
    const encodedIp = encodeURIComponent(itemIp);
    const endpointCandidates =
      actionType === "peek"
        ? [
          `/api/tracing/peek/${encodedIp}`,
        ]
        : [
          // `/api/get_all/peek/${encodedIp}`,
          `/api/tracing/get_all/${encodedIp}`,
        ];

    setLoadingDetails(true);
    setDetailsError(null);
    setActionResponse(null);

    try {
      let lastStatus = null;

      for (const url of endpointCandidates) {
        const response = await fetch(url, { method: "GET" });
        lastStatus = response.status;

        if (response.ok) {
          const result = await response.json();
          setActionResponse(result);
          return;
        }
      }

      throw new Error(`Failed to fetch tracing data (status: ${lastStatus || "unknown"})`);
    } catch (err) {
      setDetailsError(err.message || "Failed to fetch tracing data");
    } finally {
      setLoadingDetails(false);
    }
  };

  const handlePeekClick = (item) => {
    setSelectedItem(item);
    setActiveAction("peek");
    setSelectedItemDetails(null);
    fetchTracePayload(item.ip, "peek");
  };

  const handleTraceAllClick = (item) => {
    setSelectedItem(item);
    setActiveAction("trace-all");
    setSelectedItemDetails(null);
    fetchTracePayload(item.ip, "trace-all");
  };

  const handleActionClick = (item, action) => {
    setSelectedItem(item);
    setActiveAction(action);
    setActionResponse(null);
    setDetailsError(null);
  };

  const resetState = () => {
    setSelectedItem(null);
    setActiveAction(null);
    setSelectedItemDetails(null);
    setActionResponse(null);
    setDetailsError(null);
  };

  const handleReset = async () => {
    if (!selectedItem?.ip) return;

    setResetting(true);
    setDetailsError(null);

    try {
      const response = await fetch(
        `/api/debug_diagnosis/rdma/reset_stats/${encodeURIComponent(selectedItem.ip)}`,
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        throw new Error("Failed to reset device stats");
      }

      fetchItemDetails(selectedItem.ip);
    } catch (err) {
      setDetailsError(err.message || "Failed to reset device stats");
    } finally {
      setResetting(false);
    }
  };
  const handleUpdate = () =>
    selectedItem && fetchItemDetails(selectedItem.ip);
  const handleBackToList = () => resetState();
  const handleBackToHome = () => {
    setCurrentRoute(ROUTES.HOME);
    setData([]);
    setError(null);
    resetState();
  };

  const compareIpAddresses = (leftIp = "", rightIp = "") => {
    const leftParts = leftIp.split(".").map(Number);
    const rightParts = rightIp.split(".").map(Number);

    for (let i = 0; i < 4; i += 1) {
      const diff = (leftParts[i] || 0) - (rightParts[i] || 0);
      if (diff !== 0) return diff;
    }

    return 0;
  };

  const handleRescan = () => {

  };

  // Render home page
  const renderHomePage = () => (
    <div
      style={{
        ...STYLES.container,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1
        style={{
          textAlign: "center",
          color: COLORS.TITLE,
          fontSize: "2rem",
          fontWeight: "bold",
          margin: "0",
        }}
      >
        {APP_CONFIG.TITLE}
      </h1>

      {loading && <LoadingContainer size="large" />}
      {error && <ErrorContainer />}
      <button
        style={{
          ...STYLES.scanButton,
          position: "static",
          marginTop: "20px",
          ...(hoveredButton && {
            backgroundColor: "#0056b3",
            transform: "translateY(-2px)",
            boxShadow: "0 6px 8px rgba(0,0,0,0.15)",
          }),
        }}
        onClick={handleScan}
        onMouseEnter={() => setHoveredButton(true)}
        onMouseLeave={() => setHoveredButton(false)}
        disabled={loading}
      >
        {loading ? (
          <span style={FLEX_LAYOUTS.centerRow}>
            <Loader color={COLORS.WHITE} />
            {APP_CONFIG.LOADING_TEXT}
          </span>
        ) : (
          APP_CONFIG.SCAN_BUTTON_TEXT
        )}
      </button>
    </div>
  );

  // Render details panel
  const renderDetailsPanel = () => (
    <div style={STYLES.detailsPanel}>
      <h2 style={{ ...STYLES.detailsHeader, marginTop: "0" }}>Node Details</h2>

      <div
        style={{
          backgroundColor: COLORS.LIGHT_GRAY,
          padding: "15px",
          borderRadius: "8px",
          marginBottom: "20px",
          borderLeft: `4px solid ${COLORS.PRIMARY}`,
        }}
      >
        <h3 style={{ color: COLORS.PRIMARY, marginTop: "0" }}>
          {selectedItem?.message || "Unknown"} - {selectedItem?.hostname || "Unknown Host"}
        </h3>
        <p
          style={{
            color: COLORS.TEXT_SECONDARY,
            fontSize: "14px",
            margin: "5px 0",
          }}
        >
          <strong>Node IP:</strong> {selectedItem?.ip || "N/A"} |{" "}
          <strong>Node Port:</strong> {selectedItem?.port || "N/A"}
        </p>
        <p
          style={{
            color: COLORS.TEXT_SECONDARY,
            fontSize: "14px",
            margin: "5px 0",
          }}
        >
          <strong>MAC Address:</strong> {selectedItem?.mac || "N/A"} |{" "}
          <strong>Status:</strong> {selectedItem?.status || "N/A"}
        </p>
      </div>

      <h3 style={{ color: COLORS.TEXT_PRIMARY, marginBottom: "15px" }}>
        Device Stats ({selectedItemDetails?.result?.length || 0} values)
      </h3>

      {loadingDetails && <LoadingContainer />}
      {detailsError && <ErrorContainer message={`Error: ${detailsError}`} />}

      <div style={{ maxHeight: "400px", overflowY: "auto" }}>
        {selectedItemDetails && (
          <div
            style={{
              backgroundColor: COLORS.WHITE,
              margin: "15px 0",
              padding: "15px",
              borderRadius: "8px",
              border: `2px solid ${COLORS.PRIMARY}`,
              boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            }}
          >
            <div
              style={{
                marginBottom: "12px",
                borderBottom: `1px solid ${COLORS.LIGHT_GRAY}`,
                paddingBottom: "8px",
              }}
            >
              <h4
                style={{
                  color: COLORS.PRIMARY,
                  margin: "0 0 5px 0",
                  fontSize: "16px",
                }}
              >
                {selectedItemDetails.abi_name} - {selectedItemDetails.function_name}
              </h4>
              <p
                style={{
                  color: COLORS.TEXT_SECONDARY,
                  fontSize: "12px",
                  margin: "0",
                }}
              >
                <strong>Device:</strong> {selectedItem?.ip || "N/A"} |{" "}
                <strong>Hostname:</strong> {selectedItem?.hostname || "N/A"}
              </p>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "8px",
              }}
            >
              {(selectedItemDetails.result || []).map((stat, statIndex) => (
                <div
                  key={`${stat.name}-${statIndex}`}
                  style={{
                    ...STYLES.detailsItem,
                    margin: "0",
                    padding: "8px 12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <span
                      style={{
                        color: COLORS.TEXT_PRIMARY,
                        fontSize: "14px",
                        fontWeight: "500",
                      }}
                    >
                      {stat.name}
                    </span>
                    <span
                      style={{
                        color: COLORS.PRIMARY,
                        fontSize: "16px",
                        fontWeight: "bold",
                        backgroundColor: COLORS.LIGHT_BLUE,
                        padding: "2px 6px",
                        borderRadius: "4px",
                      }}
                    >
                      {stat.value?.toLocaleString?.() ?? String(stat.value)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={STYLES.buttonGroup}>
        <Button variant="danger" loading={resetting} onClick={handleReset}>
          {APP_CONFIG.RESET_BUTTON_TEXT}
        </Button>
        <Button
          variant="success"
          loading={loadingDetails}
          onClick={handleUpdate}
        >
          {APP_CONFIG.UPDATE_BUTTON_TEXT}
        </Button>
      </div>
    </div>
  );

  const renderTracePanel = () => (
    <div style={STYLES.detailsPanel}>
      <h2 style={{ ...STYLES.detailsHeader, marginTop: "0" }}>
        {activeAction === "peek" ? "Peek Trace" : "Trace All"}
      </h2>

      <div
        style={{
          backgroundColor: COLORS.LIGHT_GRAY,
          padding: "15px",
          borderRadius: "8px",
          marginBottom: "20px",
          borderLeft: `4px solid ${COLORS.PRIMARY}`,
        }}
      >
        <h3 style={{ color: COLORS.PRIMARY, marginTop: "0" }}>
          {selectedItem?.message || "Unknown"} - {selectedItem?.hostname || "Unknown Host"}
        </h3>
        <p
          style={{
            color: COLORS.TEXT_SECONDARY,
            fontSize: "14px",
            margin: "5px 0",
          }}
        >
          <strong>Node IP:</strong> {selectedItem?.ip || "N/A"} |{" "}
          <strong>Node Port:</strong> {selectedItem?.port || "N/A"}
        </p>
      </div>

      {loadingDetails && <LoadingContainer />}
      {detailsError && <ErrorContainer message={`Error: ${detailsError}`} />}

      {!loadingDetails && !detailsError && actionResponse && activeAction === "trace-all" && (
        <div
          style={{
            backgroundColor: COLORS.WHITE,
            border: `2px solid ${COLORS.PRIMARY}`,
            borderRadius: "8px",
            padding: "12px",
            maxHeight: "440px",
            overflow: "auto",
          }}
        >
          <h4
            style={{
              color: COLORS.TEXT_PRIMARY,
              margin: "0 0 12px 0",
              fontSize: "15px",
            }}
          >
            Trace Entries ({actionResponse?.result?.traces?.length || 0})
          </h4>

          {(actionResponse?.result?.traces || []).length === 0 && (
            <p style={{ color: COLORS.TEXT_SECONDARY, margin: 0 }}>
              No trace entries available.
            </p>
          )}

          {(actionResponse?.result?.traces || []).map((trace, index) => (
            <div
              key={`${trace.time_unix_ns || "trace"}-${index}`}
              style={{
                backgroundColor: COLORS.LIGHT_GRAY,
                borderLeft: `4px solid ${COLORS.PRIMARY}`,
                borderRadius: "6px",
                padding: "10px 12px",
                marginBottom: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: "10px",
                  marginBottom: "6px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ color: COLORS.TEXT_PRIMARY, fontSize: "12px", fontWeight: 600 }}>
                  {trace.trace_level || "N/A"}
                </span>
                <span style={{ color: COLORS.TEXT_SECONDARY, fontSize: "12px" }}>
                  {trace.time_unix_ns || "N/A"}
                </span>
              </div>

              <p style={{ margin: "0 0 6px 0", color: COLORS.TEXT_PRIMARY, fontSize: "13px" }}>
                <strong>{trace.file_name || "Unknown file"}</strong> :: {trace.func_name || "Unknown function"}
              </p>

              <p style={{ margin: "0 0 6px 0", color: COLORS.TEXT_SECONDARY, fontSize: "12px" }}>
                PID: {trace.pid ?? "N/A"} | TID: {trace.tid ?? "N/A"} | Line: {trace.line_number ?? "N/A"}
              </p>

              <p
                style={{
                  margin: 0,
                  color: COLORS.TEXT_PRIMARY,
                  fontSize: "12px",
                  wordBreak: "break-word",
                }}
              >
                {trace.msg || "No message"}
              </p>
            </div>
          ))}
        </div>
      )}

      {!loadingDetails && !detailsError && actionResponse && (
        activeAction !== "trace-all" && (


          

          <div
            style={{
              backgroundColor: COLORS.WHITE,
              border: `2px solid ${COLORS.PRIMARY}`,
              borderRadius: "8px",
              padding: "12px",
              maxHeight: "440px",
              overflow: "auto",
            }}
          >
            <pre
              style={{
                margin: 0,
                fontSize: "12px",
                color: COLORS.TEXT_PRIMARY,
                whiteSpace: "pre-wrap",
                wordBreak: "break-word",
              }}
            >
              {JSON.stringify(actionResponse, null, 2)}
            </pre>
          </div>
        )
      )}
    </div>
  );

  // Render list page
  const renderListPage = () => (
    <div style={{ ...STYLES.container, height: "100%" }}>
      {/* <Button
        variant="secondary"
        onClick={handleBackToHome}
        style={{ marginBottom: "20px" }}
      >
        {APP_CONFIG.BACK_BUTTON_TEXT}
      </Button>

      <br />
      <Button
        variant="secondary"
        onClick={handleScan}
        style={{ marginBottom: "20px" }}
      >
        Rescan
      </Button> */}



      <div
        style={{
          ...STYLES.listPageContainer,
          minHeight: "calc(100% - 140px)",
        }}
      >
        {/* List Container */}
        <div style={STYLES.listContainer}>
          <h2
            style={{
              ...STYLES.header,
              color: COLORS.TEXT_PRIMARY,
              fontSize: "1.5rem",
              margin: "0 0 20px 0",
              borderBottom: `2px solid ${COLORS.PRIMARY}`,
              paddingBottom: "10px",
            }}
          >
            Scanned Devices ({data?.alive?.length} devices)
          </h2>

          {[...(data?.alive || [])]
            .sort((a, b) => compareIpAddresses(a?.ip, b?.ip))
            .map((item, index) => (
              <div
                key={item.ip}
                style={{
                  ...STYLES.listItem,
                  ...(hoveredItem === item.ip && STYLES.listItemHover),
                  ...(selectedItem?.ip === item.ip && {
                    backgroundColor: COLORS.LIGHT_BLUE,
                    borderLeft: `4px solid ${COLORS.PRIMARY}`,
                  }),
                }}
                onMouseEnter={() => setHoveredItem(item.ip)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <h3
                  style={{
                    color: COLORS.PRIMARY,
                    marginTop: "0",
                    marginBottom: "10px",
                  }}
                >
                  {`Device: ${index} - ${item.hostname || item.ip || "Unknown Host"}`}
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(4, minmax(80px, 1fr))",
                    gap: "8px",
                  }}
                >
                  <Button
                    variant="primary"
                    onClick={() => handleStatsClick(item)}
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    Stats
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleActionClick(item, "config")}
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    Config
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => handleTraceAllClick(item)}
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    Trace All
                  </Button>
                  {/* <Button
                    variant="secondary"
                    onClick={() => handlePeekClick(item)}
                    style={{ padding: "8px 10px", fontSize: "13px" }}
                  >
                    Peek
                  </Button> */}
                </div>
              </div>
            ))}
        </div>

        {/* Details Panel */}
        {selectedItem && activeAction === "stats" && renderDetailsPanel()}
        {selectedItem && (activeAction === "peek" || activeAction === "trace-all") && renderTracePanel()}
      </div>
    </div>
  );

  // Main render
  return (
    <div style={{ height: "100vh", backgroundColor: COLORS.BACKGROUND }}>
      <Navbar />
      <main style={{ height: `calc(100vh - ${NAVBAR_HEIGHT})` }}>
        {currentRoute === ROUTES.HOME && renderHomePage()}
        {currentRoute === ROUTES.LIST && renderListPage()}
      </main>
    </div>
  );
}

export default App;
