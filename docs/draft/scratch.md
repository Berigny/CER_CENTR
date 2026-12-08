For tracking which SharePoint files Microsoft 365 Copilot (via Work IQ) accesses, the primary telemetry source is the Microsoft Purview Unified Audit Log, specifically the CopilotInteraction event.
1. Best Telemetry for Document Access
Every time Work IQ retrieves grounding data to answer a prompt, it writes a CopilotInteraction record containing a CopilotEventData payload. The most valuable property inside that payload is AccessedResources, which logs an array of every file, email, or site Copilot touched:
 * SiteUrl & Name: The exact SharePoint/OneDrive URL and filename.
 * ID & Type: The unique resource identifier and workload type.
 * Action & Status: Whether it was a read/modify action and if it succeeded or failed (e.g., blocked by policy).
 * SensitivityLabelId: The Purview sensitivity label applied to the file at the time of access.
 * AppHost & AgentId: Where the user ran the prompt (e.g., BizChat, Word, SharePoint, or a specific custom agent).
Note: The audit log proves who triggered access to which file and when, but it does not contain the prompt or response text itself. That text is stored separately in the user's hidden mailbox folder and accessed via Purview Content Search / eDiscovery or surfaced in Purview DSPM for AI.
2. Tracking Access Based on Keyword Phrases Inside Files
Not natively out of the box in the audit log. CopilotInteraction only logs file metadata—it does not inspect or log the body text of the SharePoint document at retrieval time.
To track access to files containing specific keyword phrases, you have two main architectural patterns:
Approach A: Purview Custom SIT + Auto-Labeling (Native / E5)
This pushes the keyword matching into Purview's classification layer so it shows up directly in Copilot telemetry:
 * Create a Custom Sensitive Information Type (SIT) in Microsoft Purview using a keyword dictionary or regex for your target phrases.
 * Configure a Purview Auto-labeling policy (or DLP policy) that tags any SharePoint file matching that Custom SIT with a dedicated Sensitivity Label.
 * Monitor AccessedResources[].SensitivityLabelId in the CopilotInteraction audit logs (or view it directly in Purview DSPM for AI). Anytime Work IQ reads a file containing those keywords, that label ID fires in the telemetry.
Approach B: Graph Search + SIEM Join (Code-First / No Auto-Labeling Required)
If you want ad-hoc keyword tracking without rolling out tenant-wide sensitivity labels (or without E5 Compliance licensing):
 * Index the target files: Run a scheduled job using the Microsoft Graph Search API (POST /search/query with entityTypes: ["driveItem"]) querying SharePoint for your exact keyword phrases. Store the resulting webUrl / id list in a watchlist or lookup table.
 * Stream audit logs: Ingest CopilotInteraction records into your SIEM (e.g., Microsoft Sentinel) via the Office 365 Management Activity API.
 * Join on access: Run a KQL query joining AccessedResources[].SiteUrl (or ID) against your keyword-matched file watchlist.
(If you only need reactive, after-the-fact checks, you can also run a Purview Content Search against Copilot interactions for those keywords—though that only catches cases where the keyword appeared in the user's prompt or Copilot's generated response, not when Work IQ silently read the file for background context.)

 
