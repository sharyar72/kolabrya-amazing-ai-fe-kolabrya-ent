import React, { useMemo, useState, useEffect, useRef, useCallback } from "react";
import Tree from "react-d3-tree";
// Assuming these imports are correct for your project structure:
import DocumentNavbar from "layout/CaseLibraryDashboard";
import { GetDashboardMenuItems } from "components/Menu-Items/menu-items";
import { useParams } from "@reach/router";
import { HttpService } from "services/httpservice";

// ------------------------------------------
// --- Icons (SVG Components) ---
const WarningIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>);
const CalendarIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-yellow-800 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>);
const UserIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-purple-700 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>);
const NameTagIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-green-700 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5.99c2.21 0 4 1.79 4 4v5.99c0 2.21-1.79 4-4 4H7.01c-2.21 0-4-1.79-4-4V7c0-2.21 1.79-4 4-4z" /></svg>);
const DocumentIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-blue-700 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>);
const BriefcaseIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-pink-700 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M21 13.5h-8.156A1.996 1.996 0 0110 11.5V10a2 2 0 00-2-2H3a2 2 0 00-2 2v4a2 2 0 002 2h8a2 2 0 002-2v-1.5h8.5a.5.5 0 00.5-.5V14a.5.5 0 00-.5-.5z" /></svg>);
const CommentIcon = () => (<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-orange-700 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-4 4v-4z" /></svg>);
const PlusIcon = ({ className = "" }) => (<svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>);
const MinusIcon = ({ className = "" }) => (<svg xmlns="http://www.w3.org/2000/svg" className={`h-3 w-3 ${className}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M20 12H4" /></svg>);
// ------------------------------------------

// --- Legend Component ---
const Legend = () => {
  const legendItems = [
    { level: 1, name: "Allegation (L1)", color: "border-red-500" },
    { level: 2, name: "Incident (L2)", color: "border-yellow-500" },
    { level: 3, name: "Role (L3)", color: "border-purple-500" },
    { level: 4, name: "Person (L4)", color: "border-green-500" },
    { level: 5, name: "Details (L5)", color: "border-orange-500" },
  ];
  return (
    <div className="absolute bottom-4 left-6 bg-white p-3 px-5 rounded-lg shadow-xl border border-gray-200 z-30 opacity-90 hover:opacity-100 transition-opacity">
      <h4 className="text font-bold mb-2 text-gray-700">Hierarchy</h4>
      <div className="space-y-1">
        {legendItems.map((item) => (
          <div key={item.level} className="flex items-center text-sm text-gray-600">
            <div className={`w-2 h-2 rounded-sm mr-2 border-2 ${item.color}`}></div>
            {item.name}
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Zoom Controls Component ---
const ZoomControls = ({ onZoomIn, onZoomOut, onReset }: { onZoomIn: () => void, onZoomOut: () => void, onReset: () => void }) => {
  return (
    <div className="absolute bottom-4 right-4 flex flex-col space-y-1 z-30">
      <button onClick={onZoomIn} className="bg-white p-2 rounded shadow-md border border-gray-200 hover:bg-gray-100 text-gray-700 active:bg-gray-200" title="Zoom In">
        <PlusIcon className="h-4 w-4" />
      </button>
      <button onClick={onZoomOut} className="bg-white p-2 rounded shadow-md border border-gray-200 hover:bg-gray-100 text-gray-700 active:bg-gray-200" title="Zoom Out">
        <MinusIcon className="h-4 w-4" />
      </button>
      <button onClick={onReset} className="bg-white p-2 rounded shadow-md border border-gray-200 hover:bg-gray-100 text-gray-700 text-[10px] font-bold active:bg-gray-200" title="Fit to Screen">
        FIT
      </button>
    </div>
  )
}

interface InteractiveMapProps {

}

const InteractiveMap: React.FC<InteractiveMapProps> = () => {

  // --- State for API Data and Loading ---
  const [caseData, setCaseData] = useState<any>(null);
  const [loader, setLoader] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { caseuuid } = useParams()

  // --- Map Status State (0=Processing, 1=Success, 2=Failed) ---
  const [mapStatus, setMapStatus] = useState<number | null>(null);
  const pollingTimer = useRef<NodeJS.Timeout | null>(null);

  // --- Local State for Map Interactions ---
  const [expandedAllegations, setExpandedAllegations] = useState<string[]>([]);
  const [expandedIncidents, setExpandedIncidents] = useState<string[]>([]);
  const [expandedParties, setExpandedParties] = useState<string[]>([]);
  const [expandedPartyDetails, setExpandedPartyDetails] = useState<string[]>([]);

  const [modalData, setModalData] = useState<any>(null);
  const modalRef = useRef<HTMLDivElement>(null);

  // --- Tree & Zoom State ---
  const treeContainer = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [translate, setTranslate] = useState({ x: 400, y: 50 });
  const [zoom, setZoom] = useState<number>(1);

  // --- Close Modal Handler ---
  const closeModal = useCallback(() => {
    setModalData(null);
  }, []);

  // ----- Helper Functions -----
  const getPartyDisplayName = (partyId: string, data: any) => {
    if (!partyId || !data?.parties) return `Party ${partyId || 'Unknown'}`;
    const party = data.parties.find((p: any) => p?.party_id === partyId);
    return party ? party.display_name : `Party ${partyId}`;
  };

  const getPartyBackground = (partyId: string, data: any) => {
    if (!partyId || !data?.parties) return undefined;
    return data.parties.find((p: any) => p?.party_id === partyId)?.role_background;
  };

  const getEvidence = (evidenceId: string, data: any) => {
    if (!evidenceId || !data?.evidence) return null;
    return data.evidence.find((e: any) => e?.evidence_id === evidenceId);
  }

  // --- Modal Detail Generator ---
  const getModalDetails = (type: string, nodeDatum: any) => {
    if (!nodeDatum || !nodeDatum.details) return null;
    switch (type) {
      case 'allegation':
      case 'incident':
      case 'incident_party_role':
        return {
          title: nodeDatum.name || 'Details',
          type: 'summary',
          content: nodeDatum.details.summary || nodeDatum.details.description || (nodeDatum.details.role ? `Role: ${nodeDatum.details.role}` : ''),
          violations: nodeDatum.details.policy_violations,
          date: nodeDatum.details.date_or_period,
          location: nodeDatum.details.location
        };
      case 'key_statements_box':
      case 'party_name':
        return { ...nodeDatum.details, type: 'key_statements' };
      case 'evidence_summary_box':
        return { ...nodeDatum.details, type: 'evidence_detail' };
      case 'party_background_box':
        return { ...nodeDatum.details, type: 'background_detail' };
      default:
        return null;
    }
  };

  // --- Tree Data Construction ---
  const treeData = useMemo(() => {
    if (!caseData || !caseData.allegations || !Array.isArray(caseData.allegations) || caseData.allegations.length === 0) {
      return { name: "Loading...", children: [] };
    }

    return {
      name: "Case Map",
      attributes: { type: "root" },
      children: caseData.allegations.map((allegation: any) => {
        if (!allegation) return null;
        const isAllegationExpanded = expandedAllegations.includes(allegation.allegation_id);

        const filteredIncidents = (caseData.incidents || []).filter((inc: any) => inc?.allegation_id === allegation.allegation_id);
        const canExpandAllegation = filteredIncidents.length > 0;

        const incidents = isAllegationExpanded
          ? filteredIncidents
            .map((inc: any) => {
              if (!inc) return null;
              const isIncidentExpanded = expandedIncidents.includes(inc.incident_id);

              const filteredParties = (caseData.incident_parties || []).filter((ip: any) => ip?.incident_id === inc.incident_id);
              const canExpandIncident = filteredParties.length > 0;

              const incidentParties = isIncidentExpanded
                ? filteredParties
                  .map((ip: any) => {
                    if (!ip) return null;

                    const partyRoleId = `${ip.incident_id}-${ip.party_id}`;
                    const isPartyRoleExpanded = expandedParties.includes(partyRoleId);
                    const fullPartyName = getPartyDisplayName(ip.party_id, caseData);
                    const partyDetailsId = `${partyRoleId}-D`;

                    const partyNameNode = isPartyRoleExpanded ? [{
                      name: fullPartyName,
                      attributes: {
                        type: "party_name",
                        id: partyDetailsId,
                        partyId: ip.party_id,
                        roleId: partyRoleId,
                        expanded: expandedPartyDetails.includes(partyDetailsId),
                        canExpand: true // Party name always has statement/evidence/background children
                      },
                      details: {
                        name: fullPartyName,
                        role: ip.role_in_incident,
                        incidentId: ip.incident_id,
                        statements: ip.key_statements,
                        evidenceIds: ip.evidence_ids
                      },
                      children: expandedPartyDetails.includes(partyDetailsId) ? [
                        {
                          name: `Key Statements`,
                          attributes: { type: "key_statements_box", id: `${partyDetailsId}-S` },
                          details: {
                            name: fullPartyName,
                            statements: ip.key_statements,
                            role: ip.role_in_incident
                          },
                          children: [],
                        },
                        {
                          name: `Evidence (${ip.evidence_ids?.length || 0})`,
                          attributes: { type: "evidence_summary_box", id: `${partyDetailsId}-E` },
                          details: {
                            evidence: ip.evidence_ids?.length > 0 ? getEvidence(ip.evidence_ids[0], caseData) : null,
                            evidenceIds: ip.evidence_ids,
                            allEvidence: (caseData.evidence || []).filter((e: any) => ip.evidence_ids?.includes(e?.evidence_id))
                          },
                          children: [],
                        },
                        {
                          name: `Background & Role`,
                          attributes: { type: "party_background_box", id: `${partyDetailsId}-B` },
                          details: getPartyBackground(ip.party_id, caseData),
                          children: [],
                        }
                      ] : [],
                    }] : [];

                    return {
                      name: `${(ip.role_in_incident || '').charAt(0).toUpperCase() + (ip.role_in_incident || '').slice(1)}`,
                      attributes: {
                        ...ip, // Spread might be too much, but let's be safe with current attributes
                        type: "incident_party_role",
                        id: partyRoleId,
                        expanded: isPartyRoleExpanded,
                        canExpand: true
                      },
                      details: { role: ip.role_in_incident },
                      children: partyNameNode,
                    };
                  }).filter(Boolean)
                : []
              return {
                name: inc.title || 'Untitled Incident',
                attributes: { type: "incident", id: inc.incident_id, expanded: isIncidentExpanded, canExpand: canExpandIncident },
                details: inc,
                children: incidentParties,
              };
            }).filter(Boolean)
          : [];
        return {
          name: allegation.title || 'Untitled Allegation',
          attributes: { type: "allegation", id: allegation.allegation_id, expanded: isAllegationExpanded, canExpand: canExpandAllegation },
          details: { summary: allegation.summary, policy_violations: allegation.policy_violations },
          children: incidents,
        };
      }).filter(Boolean),
    };
  }, [expandedAllegations, expandedIncidents, expandedParties, expandedPartyDetails, caseData]);

  // --- API Fetch Logic with Polling ---
  const getCaseData = useCallback(async () => {
    if (!caseuuid) return;
    try {
      // Only show global loader if status is initially unknown
      if (mapStatus === null) setLoader(true);
      setError(null);

      const { data } = await HttpService.CoreApiGet(`intelligent-map/${caseuuid}`);

      const responseBody = Array.isArray(data?.body) ? data.body[0] : null;
      const actualCaseData = responseBody?.response;
      const status = responseBody?.status; // 0=InProgress, 1=Success, 2=Failed

      setMapStatus(status ?? null);

      if (status === 1) {
        // Success
        if (actualCaseData) {
          setCaseData(actualCaseData);
          setLoader(false);
        } else {
          setError("Map data is empty or in an unexpected format.");
          setLoader(false);
        }
      }
      else if (status === 0) {
        // In Progress - Poll again in 15 seconds
        setLoader(false); // Stop generic loader, show custom UI

        if (pollingTimer.current) clearTimeout(pollingTimer.current);
        pollingTimer.current = setTimeout(() => {
          getCaseData();
        }, 15000);
      }
      else if (status === 2) {
        // Failed
        setLoader(false);
        setError("Map generation failed.");
      }
      else {
        setLoader(false);
      }

    } catch (err) {
      console.error("API Fetch Error:", err);
      setError("Failed to fetch case map data.");
      setLoader(false);
    }
  }, [caseuuid, mapStatus]);

  useEffect(() => {
    getCaseData();

    // Cleanup timer on unmount
    return () => {
      if (pollingTimer.current) clearTimeout(pollingTimer.current);
    }
  }, [getCaseData]);

  // --- Handle Resize & Initial Centering ---
  useEffect(() => {
    const handleResize = () => {
      if (treeContainer.current) {
        const { offsetWidth, offsetHeight } = treeContainer.current;
        setDimensions({
          width: offsetWidth,
          height: offsetHeight || 600,
        });
      }
    };
    handleResize();

    // Initial centering - only run once when treeContainer is available
    if (treeContainer.current && translate.x === 400 && translate.y === 50) {
      setTranslate({ x: treeContainer.current.offsetWidth / 2, y: 80 });
    }
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []); // Only run on mount

  // --- Modal Outside Click ---
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node) && modalData) {
        closeModal();
      }
    };

    if (modalData) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [modalData, closeModal]);

  // --- Zoom Handlers ---
  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 0.2, 3));
  }
  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 0.2, 0.2));
  }
  const handleReset = () => {
    setZoom(1);
    if (treeContainer.current) {
      setTranslate({ x: treeContainer.current.offsetWidth / 2, y: 80 });
    }
  };


  // --- CONDITIONAL RENDERING ---

  // 1. Status 0: Processing UI
  if (mapStatus === 0) {
    return (
      <DocumentNavbar menuItems={GetDashboardMenuItems()}>
        <div className="flex flex-col items-center justify-center h-[75vh] bg-gray-50 p-10">
          <div className="bg-white p-8 rounded-2xl shadow-xl text-center max-w-md border border-gray-100">
            {/* Spinner */}
            <div className="relative w-16 h-16 mx-auto mb-6">
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-200 rounded-full opacity-25"></div>
              <div className="absolute top-0 left-0 w-full h-full border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
            </div>

            <h2 className="text-xl font-bold text-gray-800 mb-2">Map Generation in Progress</h2>
            <p className="text-gray-500 text-sm mb-6">
              We are currently analyzing the case files and generating the intelligent map.
              This process may take a few moments.
            </p>

            <div className="flex items-center justify-center space-x-2 bg-blue-50 text-blue-700 px-4 py-2 rounded-full text-xs font-semibold animate-pulse">
              <span>Updating automatically...</span>
            </div>
          </div>
        </div>
      </DocumentNavbar>
    );
  }

  // 2. Status 2: Failed UI
  if (mapStatus === 2) {
    return (
      <DocumentNavbar menuItems={GetDashboardMenuItems()}>
        <div className="flex flex-col items-center justify-center h-[75vh] bg-gray-50">
          <div className="text-center p-8 bg-white rounded-xl shadow-lg border border-red-100 max-w-lg">
            <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-100">
              <WarningIcon />
            </div>
            <h2 className="text-xl font-bold text-gray-800 mb-2">Map Creation Failed</h2>
            <p className="text-gray-600 mb-4 text-sm">
              The system encountered an error while processing the case files.
              The map could not be generated.
            </p>
          </div>
        </div>
      </DocumentNavbar>
    );
  }

  // 3. Generic Loading (Initial fetch only)
  if (loader) {
    return <DocumentNavbar menuItems={GetDashboardMenuItems()}>
      <div className="p-10 text-center text-lg text-gray-600 font-semibold">Loading Case Map...</div>
    </DocumentNavbar>;
  }

  // 4. Error State (Generic) or Empty Data
  if (error || !caseData || !caseData.allegations || caseData.allegations.length === 0) {
    return <DocumentNavbar menuItems={GetDashboardMenuItems()}>
      <div className="p-10 text-center">
        <div className="text-lg font-semibold text-red-600">{error || "No data found to build the case map."}</div>
        <p className="text-sm text-gray-500 mt-2">Create a new case to try out this new feature.</p>
      </div>
    </DocumentNavbar>;
  }


  // --- Custom Node Renderer ---
  const renderNode = ({ nodeDatum }: any) => {
    if (!nodeDatum) return <g></g>;
    const type = nodeDatum.attributes?.type;
    if (type === "root") return <g></g>;

    const isAllegation = type === "allegation";
    const isIncident = type === "incident";
    const isPartyRole = type === "incident_party_role";
    const isPartyName = type === "party_name";
    const isKeyStatementBox = type === "key_statements_box";
    const isEvidenceSummaryBox = type === "evidence_summary_box";
    const isBackgroundBox = type === "party_background_box";

    // Show expansion only if it's marked as expandable in data
    const canExpand = nodeDatum.attributes?.canExpand;
    const isExpandable = (isAllegation || isIncident || isPartyRole || isPartyName) && canExpand;
    const isExpanded = nodeDatum.attributes?.expanded;

    const hasDetails = !!(nodeDatum.details?.summary || nodeDatum.details?.description || (nodeDatum.details?.policy_violations && nodeDatum.details.policy_violations.length > 0));

    // Show footer only if it's not a party/role node, and if it's an allegation, it must have details
    const showFooter = !(isPartyRole || isPartyName);

    // --- COMPACT DIMENSIONS ---
    const width = isPartyRole ? 180 : (isPartyName ? 200 : (isKeyStatementBox || isEvidenceSummaryBox || isBackgroundBox ? 180 : 220));
    // Dynamic height based on whether footer is showing
    const height = showFooter ? 75 : 55;

    const x = -width / 2;
    const y = -height / 2;

    const handleExpansionClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      const id = nodeDatum.attributes?.id;
      if (!id) return;
      if (isAllegation) {
        setExpandedAllegations((prev) => prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]);
      } else if (isIncident) {
        setExpandedIncidents((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
      } else if (isPartyRole) {
        setExpandedParties((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
      } else if (isPartyName) {
        setExpandedPartyDetails((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
      }
    };

    const handleDetailClick = (e: React.MouseEvent) => {
      e.stopPropagation();
      const modalContent = getModalDetails(type, nodeDatum);
      if (modalContent) {
        setModalData(modalContent);
      }
    };

    const getCardStyle = () => {
      if (isAllegation) return { base: "bg-red-50 text-red-900 border border-red-500", detailColor: '#DC2626' };
      if (isIncident) return { base: "bg-yellow-50 text-yellow-900 border-2 border-yellow-600 shadow-sm", detailColor: '#D97706' };
      if (isPartyRole) return { base: "bg-purple-50 text-purple-900 border-2 border-purple-400 shadow-sm", detailColor: '#9333EA' };
      if (isPartyName) return { base: "bg-green-50 text-green-900 border-2 border-green-400 shadow-md", detailColor: '#10B981' };
      if (isKeyStatementBox) return { base: "bg-orange-50 text-orange-900 border-2 border-orange-400 shadow-sm", detailColor: '#D97706' };
      if (isEvidenceSummaryBox) return { base: "bg-blue-50 text-blue-900 border-2 border-blue-400 shadow-sm", detailColor: '#2563EB' };
      if (isBackgroundBox) return { base: "bg-pink-50 text-pink-900 border-2 border-pink-400 shadow-sm", detailColor: '#DB2777' };
      return { base: "bg-gray-100", detailColor: '#4B5563' };
    };

    const { base, detailColor } = getCardStyle();

    const nodeTitle = (nodeDatum.name || "Unknown").toUpperCase();

    return (
      <g>
        <foreignObject x={x} y={y} width={width} height={height}>
          <div
            className={`w-full h-full rounded-lg px-3 py-2 flex flex-col justify-between transition-all duration-200 shadow-md hover:shadow-lg ${base}`}
          >
            {/* Header: Icon + Title + Expand Button */}
            <div className="flex items-start justify-between">
              <div className="flex items-center min-w-0">
                <div className="flex-shrink-0 mr-2">
                  {isAllegation && <WarningIcon />}
                  {isIncident && <CalendarIcon />}
                  {isPartyRole && <UserIcon />}
                  {isPartyName && <NameTagIcon />}
                  {isKeyStatementBox && <CommentIcon />}
                  {isEvidenceSummaryBox && <DocumentIcon />}
                  {isBackgroundBox && <BriefcaseIcon />}
                </div>
                {/* Truncated Title */}
                <span className="text-xs font-semibold truncate leading-tight block" title={nodeDatum.name}>
                  {nodeTitle}
                </span>
              </div>

              {isExpandable && (
                <div
                  className="flex-shrink-0 p-0.5 rounded cursor-pointer hover:bg-black/10 transition ml-1"
                  onClick={handleExpansionClick}
                >
                  {isExpanded ? <MinusIcon className="text-current opacity-60" /> : <PlusIcon className="text-current opacity-60" />}
                </div>
              )}
            </div>

            {/* Footer: Detail Button */}
            {showFooter && <div className="text-left mt-1 border-t border-black/5 pt-1">
              <button
                className="text-[9px] font-bold uppercase tracking-wide cursor-pointer hover:underline"
                style={{ color: detailColor }}
                onClick={handleDetailClick}
              >
                Show Details
              </button>
            </div>}

          </div>
        </foreignObject>
      </g>
    );
  };

  // --- Path Class Func ---
  const getPathClass = (link: any) => {
    if (link.source?.data?.attributes?.type === 'root') {
      return 'invisible-path';
    }
    return 'visible-path marker-end-arrowhead';
  };

  // --- Modal Content Logic ---
  const renderModalContent = () => {
    if (!modalData) return null;
    const modalTitleColor = modalData.type === 'summary' ? 'border-gray-500' :
      modalData.type === 'key_statements' ? 'border-orange-500' :
        modalData.type === 'evidence_detail' ? 'border-blue-500' :
          modalData.type === 'background_detail' ? 'border-pink-500' : 'border-gray-300';

    if (modalData.type === 'summary') {
      return (
        <div ref={modalRef} className={`bg-white rounded-xl p-6 max-w-lg w-full shadow-2xl border-t-4 ${modalTitleColor}`} onClick={e => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-gray-800 mb-2">{modalData.title}</h3>
          {modalData.violations && modalData.violations.length > 0 && (
            <p className="text-sm font-semibold text-red-700 mb-2">Policy Violation: {modalData.violations?.join()}</p>
          )}
          {modalData.date && <p className="text-sm font-semibold text-gray-700 mb-2">Date: {modalData.date}</p>}
          {modalData.location && <p className="text-sm font-semibold text-gray-700 mb-2">Location: {modalData.location}</p>}
          <h4 className="text-md font-bold mt-4 mb-2 border-b pb-1">Summary:</h4>
          <p className="text-sm text-gray-700 max-h-60 overflow-y-auto">{modalData.content || 'No detailed summary available.'}</p>
        </div>
      );
    }

    if (modalData.type === 'key_statements') {
      return (
        <div ref={modalRef} className={`bg-white rounded-xl p-6 max-w-lg w-full shadow-2xl border-t-4 ${modalTitleColor}`} onClick={e => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Key Statements by {modalData.name}</h3>
          <p className="text-sm font-semibold text-purple-700 mb-4">Role: {modalData.role.charAt(0).toUpperCase() + modalData.role.slice(1)}</p>
          {modalData.statements && modalData.statements.length > 0 ? (
            <>
              <h4 className="text-md font-bold mt-4 mb-2">Recorded Statements:</h4>
              <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
                {modalData.statements.map((stmt: any, index: number) => (
                  <blockquote key={index} className="border-l-4 border-gray-200 pl-4 py-2 bg-gray-50 rounded">
                    <p className="italic text-gray-700 text-sm">"{stmt.quoted_text}"</p>
                    <p className="text-xs text-gray-500 mt-1">Source: {stmt.source_reference}</p>
                  </blockquote>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-500 italic mt-4">No key statements recorded for this party in this incident.</p>
          )}
        </div>
      );
    }

    if (modalData.type === 'evidence_detail') {
      return (
        <div ref={modalRef} className={`bg-white rounded-xl p-6 max-w-lg w-full shadow-2xl border-t-4 ${modalTitleColor}`} onClick={e => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Associated Evidence ({modalData.evidenceIds?.length || 0})</h3>
          <p className="text-sm font-semibold text-blue-700 mb-4">Files related to this party and incident.</p>

          {modalData.allEvidence && modalData.allEvidence.length > 0 ? (
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
              {modalData.allEvidence.map((ev: any, index: number) => (
                <div key={index} className="border border-gray-200 p-3 rounded-lg bg-gray-50">
                  <p className="text-sm font-bold text-gray-700">File: {ev.source_reference}</p>
                  <p className="text-xs text-gray-600 mt-1"><b>Type:</b> {ev.type}</p>
                  <p className="text-sm text-gray-600 mt-2"><b>Description:</b> {ev.description}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500 italic mt-4">No specific evidence linked to this party/incident.</p>
          )}
        </div>
      );
    }

    if (modalData.type === 'background_detail') {
      return (
        <div ref={modalRef} className={`bg-white rounded-xl p-6 max-w-lg w-full shadow-2xl border-t-4 ${modalTitleColor}`} onClick={e => e.stopPropagation()}>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Party Background & Role</h3>
          <p className="text-sm text-gray-600 mt-2"><b>Job Title:</b> {modalData.job_title || 'N/A'}</p>
          <p className="text-sm text-gray-600"><b>Department:</b>{modalData.department || 'N/A'}</p>
          <p className="text-sm text-gray-600 mt-2"><b>Role in Case:</b> {modalData.relation_to_case}</p>
          <p className="text-sm text-gray-600 mt-2"><b>Other Notes:</b> {modalData.other_notes || 'None'}</p>
        </div>
      );
    }

    return null;
  };

  console.log({ caseData });

  return (
    <DocumentNavbar menuItems={GetDashboardMenuItems()}>
      <div className="p-4 bg-gray-50 h-[75vh] relative overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 text-gray-800">Case Investigation Map</h2>

        <div ref={treeContainer} style={{ width: "100%", height: "75vh", border: "1px solid #e5e7eb", borderRadius: "8px", background: "white", position: 'relative', overflow: 'hidden' }}>
          {/* SVG Marker Definition for Arrows */}
          <svg style={{ position: "absolute", width: 0, height: 0 }}>
            <defs>
              <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="0" refY="3.5" orient="auto">
                <polygon points="0 0, 10 3.5, 0 7" fill="#9CA3AF" />
              </marker>
            </defs>
          </svg>

          {treeData && treeData.children.length > 0 && (
            <Tree
              data={treeData}
              orientation="vertical"
              pathFunc="straight"
              renderCustomNodeElement={renderNode}
              pathClassFunc={getPathClass}

              // ZOOM & PAN CONFIGURATION
              translate={translate}
              zoom={zoom}
              zoomable={true}
              onUpdate={(state) => {
                // Sync internal drag with local state so buttons don't reset the view
                setTranslate(state.translate);
                // We don't sync zoom here to avoid loops, zoom is driven by state or internal wheel
                if (state.zoom !== zoom) setZoom(state.zoom);
              }}

              separation={{ siblings: 2, nonSiblings: 2.5 }}
              nodeSize={{ x: 240, y: 150 }} // Adjusted for compact boxes
            />
          )}

          {/* --- Zoom Controls (Bottom Right) --- */}
          <ZoomControls onZoomIn={handleZoomIn} onZoomOut={handleZoomOut} onReset={handleReset} />
        </div>

        {/* --- Legend Component (Bottom Left) --- */}
        <Legend />

        {/* --- CSS for paths --- */}
        <style>{`
            .invisible-path { display: none !important; stroke-opacity: 0; }
            .visible-path { stroke: #9CA3AF; stroke-width: 2px; fill: none; }
            .marker-end-arrowhead { marker-end: url(#arrowhead); }
        `}</style>

        {/* --- Modal Container --- */}
        {modalData && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 backdrop-blur-sm" onClick={closeModal}>
            {renderModalContent()}
            <div className="absolute top-4 right-4 z-50">
              <button
                className="text-white text-2xl p-2 rounded-full bg-black bg-opacity-30 hover:bg-opacity-50 transition"
                onClick={closeModal}
              >
                &times;
              </button>
            </div>
          </div>
        )}
      </div>
    </DocumentNavbar>
  );
};

export default InteractiveMap;
