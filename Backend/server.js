const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const axios = require("axios");
const xml2js = require("xml2js");

const app = express();
app.use(cors());
app.use(bodyParser.json());

// GLOBAL SAP SETTINGS
const SAP_URL = "http://172.17.19.24:8000/sap/opu/odata/SAP/ZJS_EMP_PORT_SRV_01";
const SAP_CLIENT_PARAM = { "sap-client": "100" };
const SAP_CREDENTIALS = {
  username: "K901842",
  password: "Jobi@270404"
};

// ------------------------------------------------
// 🔹 LOGIN API
// ------------------------------------------------
// ------------------------------------------------
// 🔹 UPDATED LOGIN API
// ------------------------------------------------
app.post("/api/login", async (req, res) => {
  const { EmployeeId, Password } = req.body;

  if (!EmployeeId || !Password) {
    return res.status(400).json({ error: "EmployeeId and Password required" });
  }

  const loginURL =
    `${SAP_URL}/ZEMP_LOGINSet(EmployeeId='${EmployeeId}',Password='${Password}')`;

  try {
    const response = await axios.get(loginURL, {
      params: SAP_CLIENT_PARAM,
      auth: SAP_CREDENTIALS,
      headers: { Accept: "application/xml" }
    });

    xml2js.parseString(response.data, { explicitArray: false }, (err, result) => {
      if (err) return res.status(500).json({ error: "XML Parse Failed" });

      const props = result?.entry?.content?.["m:properties"];
      if (!props) return res.status(401).json({ error: "Invalid Credentials" });

      const message = props["d:Password"];

      if (message === "Login Successful") {
        return res.json({
          status: "SUCCESS",
          employeeId: props["d:EmployeeId"],
          message
        });
      }

      return res.status(401).json({
        status: "FAILED",
        employeeId: props["d:EmployeeId"],
        message: message || "Invalid Credentials"
      });
    });

  } catch (error) {
    console.error("Login Error:", error.message);
    return res.status(500).json({ error: "SAP Login Request Failed" });
  }
});



// ------------------------------------------------
// 🔹 PROFILE API
// ------------------------------------------------
app.get("/api/profile/:employeeId", async (req, res) => {
  const employeeId = req.params.employeeId;
  const profileURL =
    `${SAP_URL}/ZEMP_PROFILESet?$filter=EmployeeId eq '${employeeId}'`;

  try {
    const response = await axios.get(profileURL, {
      params: SAP_CLIENT_PARAM,
      auth: SAP_CREDENTIALS,
      headers: { Accept: "application/xml" }
    });

    xml2js.parseString(response.data, { explicitArray: false }, (err, result) => {
      if (err) return res.status(500).json({ error: "XML Parse Failed" });

      const entry = result.feed?.entry;
      if (!entry) return res.status(404).json({ message: "Profile Not Found" });

      const props = entry.content["m:properties"];
      const formattedData = {};

      Object.keys(props).forEach((key) => {
        formattedData[key.replace("d:", "")] = props[key];
      });

      res.json(formattedData);
    });

  } catch (error) {
    console.error("Profile API Error:", error.message);
    res.status(500).json({ error: "SAP Request Failed" });
  }
});

// ------------------------------------------------
// 🔹 LEAVE REQUEST API (NEW)
// ------------------------------------------------
app.get("/api/leave-request/:employeeId", async (req, res) => {
  const { employeeId } = req.params;

  const leaveURL =
    `${SAP_URL}/ZEMP_LEAVEREQSet?$filter=EmployeeId eq '${employeeId}'`;

  try {
    const response = await axios.get(leaveURL, {
      params: SAP_CLIENT_PARAM,
      auth: SAP_CREDENTIALS,
      headers: { Accept: "application/xml" }
    });

    xml2js.parseString(response.data, { explicitArray: false }, (err, parsed) => {
      if (err) return res.status(500).json({ error: "XML Parse Failed" });

      const entries = parsed?.feed?.entry || [];

      const formatted = entries.map((item) => {
        const props = item.content["m:properties"];
        const obj = {};
        Object.keys(props).forEach(key => {
          obj[key.replace("d:", "")] = props[key];
        });
        return obj;
      });

      return res.json(formatted);
    });

  } catch (error) {
    console.error("Leave Request API Error:", error.message);
    res.status(500).json({ error: "SAP Leave Request Fetch Failed" });
  }
});

// ============================
// 🔹 Get Payslip Details (JSON)
// ============================
app.get("/api/payslip/:employeeId", async (req, res) => {
  const { employeeId } = req.params;

  const url = `${SAP_URL}/ZEMP_PAYSLIPSet?$filter=EmployeeId eq '${employeeId}'`;

  try {
    const response = await axios.get(url, {
      auth: SAP_CREDENTIALS,
      headers: {
        ...SAP_CLIENT_PARAM,
        Accept: "application/json",
      }
    });

    // Return results to Angular
    res.json(response.data.d.results);
  } catch (error) {
    console.error("Payslip Error:", error.message);
    res.status(500).json({ error: "Unable to fetch payslip details" });
  }
});

// ===================================
// 🔹 Download Payslip PDF File
// ===================================
app.get("/api/payslip/:employeeId/pdf", async (req, res) => {
  const { employeeId } = req.params;

  const url = `${SAP_URL}/ZEMP_PAYSLIP_PDFSet(EMPID='${employeeId}')/$value`;

  try {
    const response = await axios.get(url, {
      auth: SAP_CREDENTIALS,
      headers: {
        ...SAP_CLIENT_PARAM,
        Accept: "application/pdf"
      },
      responseType: "arraybuffer"
    });

    // Force download in browser
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=payslip_${employeeId}.pdf`
    );

    res.send(response.data);
  } catch (error) {
    console.error("PDF Download Error:", error.message);
    res.status(500).json({ error: "Unable to download PDF file" });
  }
});


// ------------------------------------------------
// SERVER START
// ------------------------------------------------
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running : http://localhost:${PORT}`);
});

