import React, { useState, useEffect } from "react";
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { HttpService } from "services/httpservice";
import { toast } from "react-toastify";
import { CircularProgress } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { LuSave, LuCheck, LuLayoutDashboard, LuTrash2, LuPencil, LuX, LuList } from "react-icons/lu";
import { MdOutlineDashboardCustomize } from "react-icons/md";
import { GrCheckboxSelected, GrRadialSelected } from "react-icons/gr";
import { VscListSelection } from "react-icons/vsc";

type SectionData = {
  id?: string | number;
  requestUuid?: string;
  title?: string;
  description?: string;
};

interface CustomSectionProps {
  id: string; // caseUuid
  type: number | string; // reportType
  selectedSections: string[];
  setSelectedSections: React.Dispatch<React.SetStateAction<string[]>>;
}

const CustomSections: React.FC<CustomSectionProps> = ({ id, type, selectedSections, setSelectedSections }) => {
  const [section, setSection] = useState({
    name: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedDataList, setSavedDataList] = useState<SectionData[]>([]);
  const [expandedItems, setExpandedItems] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [editSection, setEditSection] = useState({
    title: "",
    description: "",
  });

  const fetchData = async () => {
    if (!id || !type) return;
    setLoading(true);
    try {
      const response: any = await HttpService.CoreApiGet(`case/get-section/${id}/${type}`);
      const body = response?.data?.body;

      if (Array.isArray(body)) {
        setSavedDataList(body);
      } else if (body && typeof body === "object" && Object.keys(body).length > 0) {
        setSavedDataList([body]);
      } else {
        setSavedDataList([]);
      }
    } catch (error) {
      console.error("Error fetching custom sections:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id, type]);

  const updateSection = (fields: Partial<{ name: string; description: string }>) => {
    setSection((prev) => ({ ...prev, ...fields }));
  };

  const handleSave = async () => {
    if (!section.name.trim()) {
      toast.warning("Please enter a section name");
      return;
    }
    setSaving(true);
    try {
      await HttpService.CoreApiPost("case/add-section", {
        reportType: type.toString(),
        caseUuid: id,
        title: section.name,
        description: section.description,
      });
      toast.success("Section saved successfully");
      setSection({ name: "", description: "" });
      fetchData();
    } catch (error) {
      console.error("Error saving custom section:", error);
      toast.error("Failed to save section");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (sectionUuid: string) => {
    setLoading(true);
    try {
      await HttpService.CoreApiGet(`case/delete-section/${id}/${sectionUuid}`);
      toast.success("Section deleted successfully");
      setSelectedSections(prev => prev.filter(uuid => uuid !== sectionUuid));
      fetchData();
    } catch (error) {
      console.error("Error deleting custom section:", error);
      toast.error("Failed to delete section");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (requestUuid: string) => {
    if (!editSection.title.trim()) {
      toast.warning("Please enter a section title");
      return;
    }
    setSaving(true);
    try {
      await HttpService.CoreApiPost("case/update-section", {
        caseUuid: id,
        requestUuid: requestUuid,
        title: editSection.title,
        description: editSection.description,
      });
      toast.success("Section updated successfully");
      setEditingId(null);
      fetchData();
    } catch (error) {
      console.error("Error updating custom section:", error);
      toast.error("Failed to update section");
    } finally {
      setSaving(false);
    }
  };

  const startEditing = (item: SectionData) => {
    setEditingId(item.requestUuid || null);
    setEditSection({
      title: item.title || "",
      description: item.description || "",
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditSection({ title: "", description: "" });
  };

  const toggleExpandedItem = (itemId: string | number) => {
    setExpandedItems((prev) => ({
      ...prev,
      [itemId]: !prev[itemId],
    }));
  };

  const handleCheckboxChange = (requestUuid: string) => {
    setSelectedSections((prev) =>
      prev.includes(requestUuid)
        ? prev.filter((id) => id !== requestUuid)
        : [...prev, requestUuid]
    );
  };

  const removeSelectedSection = (requestUuid: string) => {
    setSelectedSections((prev) => prev.filter((id) => id !== requestUuid));
  };

  return (
    <div className="w-full mx-auto mt-4 px-1">
      {/* 2. Selected Structure Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center  font-bold text-xs">
              <VscListSelection size={16} />

            </div>
            <h3 className="text-[15px] font-bold text-gray-900">Selected Structure</h3>
          </div>
          <button
            className="text-[13px] font-bold text-red-500 hover:text-red-600 transition-colors"
            onClick={() => setSelectedSections([])}
          >
            Clear All
          </button>
        </div>

        {/* Selected Sections Tags (Card Style) */}
        <div className="space-y-2 mb-6 ml-1">
          {selectedSections.length === 0 ? (
            <p className="text-[11px] text-gray-400 italic text-center py-4 bg-gray-50/50 rounded-lg border border-dashed border-gray-200">No sections selected yet</p>
          ) : (
            selectedSections.map((uuid, index) => {
              const sectionItem = savedDataList.find(s => s.requestUuid === uuid);
              if (!sectionItem) return null;
              return (
                <div key={uuid} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg py-1 px-2 shadow-[0_1px_3px_rgba(0,0,0,0.05)] group hover:border-gray-300 transition-all">
                  <div className="flex items-center gap-3">
                    <span className="h-5 w-5 flex items-center justify-center bg-white border border-gray-200 text-[10px] font-bold text-gray-400 rounded-full">{index + 1}</span>
                    <span className="text-[13px] font-semibold text-gray-800 p-2 px-3">{sectionItem.title}</span>
                  </div>
                  <button
                    onClick={() => removeSelectedSection(uuid)}
                    className="text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <LuX size={16} />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* My Saved Sections Title */}
      <div className="flex items-center gap-2 mb-4">
        <LuList size={18} className="text-gray-500" />
        <h4 className="text-[15px] font-bold text-gray-900">My Saved Sections</h4>
      </div>

      {/* Saved Sections List */}
      <div className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm mb-8">
        {savedDataList.length === 0 && !loading && (
          <p className="text-xs text-gray-500 text-center py-6">No saved sections found.</p>
        )}

        {savedDataList.map((item, index) => {
          const itemId = item.id || `saved-${index}`;
          const title = item.title || "Untitled Section";
          const isExpanded = !!expandedItems[itemId];
          const isSelected = selectedSections.includes(item.requestUuid || "");

          return (
            <div key={itemId} className={`border-b border-gray-50 last:border-0 transition-all ${isExpanded ? "bg-blue-50/10" : "bg-white"}`}>
              <div
                className="flex w-full items-start justify-between p-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => item.requestUuid && handleCheckboxChange(item.requestUuid)}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <div className="pt-0.5" onClick={(e) => e.stopPropagation()}>
                    <div
                      className={`h-5 w-5 rounded-md border-2 transition-all flex items-center justify-center cursor-pointer ${isSelected ? "bg-[#0F172A] border-[#0F172A]" : "bg-white border-gray-300 shadow-sm"}`}
                      onClick={() => item.requestUuid && handleCheckboxChange(item.requestUuid)}
                    >
                      {isSelected && <LuCheck size={14} className="text-white" strokeWidth={4} />}
                    </div>
                  </div>
                  <div className="flex flex-col min-w-0 text-left">
                    <span className={`text-[15px] font-bold tracking-tight ${isSelected ? "text-gray-900" : "text-gray-800"}`}>
                      {title}
                    </span>
                    <span className="text-[12px] text-gray-500 mt-1 leading-relaxed line-clamp-2">
                      {item.description || "No description provided"}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 ml-4" onClick={(e) => e.stopPropagation()}>
                  <button
                    onClick={() => {
                      if (editingId === item.requestUuid) {
                        cancelEditing();
                      } else {
                        startEditing(item);
                        if (!isExpanded) toggleExpandedItem(itemId);
                      }
                    }}
                    className={`h-8 w-8 flex items-center justify-center rounded-full transition-colors ${editingId === item.requestUuid ? "bg-amber-100 text-amber-600" : "hover:bg-blue-50 text-blue-500"}`}
                    title="Edit"
                  >
                    {editingId === item.requestUuid ? <LuX size={16} /> : <LuPencil size={15} />}
                  </button>
                  <button
                    onClick={() => handleDelete(item.requestUuid || "")}
                    className="h-8 w-8 flex items-center justify-center rounded-full hover:bg-red-50 text-red-500 transition-colors"
                    title="Delete"
                  >
                    <LuTrash2 size={16} />
                  </button>
                  <div
                    className="text-gray-400 p-1.5 hover:text-gray-600 cursor-pointer"
                    onClick={() => toggleExpandedItem(itemId)}
                  >
                    {isExpanded ? <IoIosArrowUp size={16} /> : <IoIosArrowDown size={16} />}
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="px-5 pb-5 pt-0">
                      {editingId === item.requestUuid ? (
                        <div className="rounded-xl bg-gray-50 p-4 border border-gray-100 space-y-4 mt-1">
                          <div>
                            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block ml-0.5">Edit Title</label>
                            <input
                              value={editSection.title}
                              onChange={(e) => setEditSection({ ...editSection, title: e.target.value })}
                              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-[14px] font-bold text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all font-sans"
                            />
                          </div>
                          <div>
                            <label className="text-[11px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block ml-0.5">Edit Description</label>
                            <textarea
                              value={editSection.description}
                              onChange={(e) => setEditSection({ ...editSection, description: e.target.value })}
                              rows={4}
                              className="w-full rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-[14px] text-gray-800 leading-relaxed focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none font-medium font-sans"
                            />
                          </div>
                          <div className="flex justify-end gap-2.5 pt-1">
                            <button
                              onClick={cancelEditing}
                              className="px-4 py-2 text-[13px] font-bold text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleUpdate(item.requestUuid || "")}
                              disabled={saving}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0068B4] px-5 py-2 text-[13px] font-bold text-white shadow-sm hover:bg-[#005c9e] disabled:opacity-50 transition-all"
                            >
                              {saving ? <CircularProgress size={14} color="inherit" /> : <LuSave size={16} />}
                              Update Section
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-gray-50/50 p-4 border border-gray-100 mt-1">
                          <p className="text-[13px] text-gray-700 font-medium leading-relaxed whitespace-pre-wrap">
                            {item.description || "No description provided."}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Create Custom Section */}
      <div className="mb-4 flex items-center gap-2">
        <MdOutlineDashboardCustomize size={16} />
        <h4 className="text-[15px] font-bold text-gray-900 ml-0.5">Create Custom Section</h4>
      </div>

      <div className="rounded-2xl border border-gray-100 bg-gray-50/40 p-3 space-y-5">
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest block ml-1">Section Name (E.G. Executive Summary)</label>
          <input
            value={section.name}
            onChange={(e) => updateSection({ name: e.target.value })}
            placeholder="Enter section title..."
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[14px] font-bold text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all shadow-sm font-sans"
          />
        </div>
        <div className="space-y-2">
          <label className="text-[11px] font-bold text-gray-500 uppercase tracking-widest block ml-1">Instructions for AI...</label>
          <textarea
            value={section.description}
            onChange={(e) => updateSection({ description: e.target.value })}
            placeholder="Write a two-paragraph executive summary based on the provided materials.
Paragraph 1: Concisely summarize the main complaints, clearly identifying the key issues, parties involved, and relevant context.
Paragraph 2: Summarize the witness statements, highlighting areas of consistency, differences in accounts, and any details that help clarify the events.
"
            rows={3}
            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-[14px] text-gray-800 font-medium leading-relaxed focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100 transition-all resize-none shadow-sm font-sans"
          />
        </div>
        <div className="flex justify-end pt-2">
          <button
            onClick={handleSave}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0068B4] px-7 py-3 text-[13px] font-bold text-white shadow-sm transition-all active:scale-95 disabled:opacity-60 hover:bg-[#005c9e]"
          >
            {saving ? <CircularProgress size={16} color="inherit" /> : <LuSave size={18} />}
            {saving ? "Creating Section..." : "Add Section"}
          </button>
        </div>
      </div>

      {loading && (
        <div className="flex justify-center p-8">
          <CircularProgress size={24} thickness={5} sx={{ color: '#0068B4' }} />
        </div>
      )}
    </div>
  );
};

export default CustomSections;
