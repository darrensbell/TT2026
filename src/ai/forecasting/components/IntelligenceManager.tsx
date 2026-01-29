import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  Trash2,
  Calendar,
  Globe,
  Edit2,
  X,
  Save,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  getForecastingRules,
  addForecastingRule,
  updateForecastingRule,
  deleteForecastingRule,
  getMarketingEvents,
  addMarketingEvent,
  updateMarketingEvent,
  deleteMarketingEvent,
  ForecastingRule,
  MarketingEvent,
} from '../../../services/forecasting/rulesService';

interface Props {
  eventName: string;
  onClose: () => void;
  onRefresh: () => void;
}

const IntelligenceManager: React.FC<Props> = ({
  eventName,
  onClose,
  onRefresh,
}) => {
  const [activeTab, setActiveTab] = useState<'timeline' | 'rules'>('timeline');
  const [rules, setRules] = useState<ForecastingRule[]>([]);
  const [events, setEvents] = useState<MarketingEvent[]>([]);

  // --- EDITING STATE ---
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);

  // --- EVENT FORM STATE ---
  const [eventDesc, setEventDesc] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [eventType, setEventType] = useState('MEDIA');
  const [eventImpact, setEventImpact] = useState(1.2);
  const [eventScope, setEventScope] = useState<'GLOBAL' | 'LOCAL'>('LOCAL');

  // --- RULE FORM STATE ---
  const [ruleText, setRuleText] = useState('');
  const [ruleCategory, setRuleCategory] = useState('TIMING');
  const [ruleImpact, setRuleImpact] = useState(1.0);
  const [ruleScope, setRuleScope] = useState<'GLOBAL' | 'LOCAL'>('GLOBAL');

  const fetchData = async () => {
    const [r, e] = await Promise.all([
      getForecastingRules(eventName),
      getMarketingEvents(eventName),
    ]);
    setRules(r);
    setEvents(e);
  };

  useEffect(() => {
    fetchData();
  }, [eventName]);

  // --- EVENT HANDLERS ---

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventDesc('');
    setEventDate('');
    setEventType('MEDIA');
    setEventImpact(1.2);
    setEventScope('LOCAL');
  };

  const handleSaveEvent = async () => {
    if (!eventDesc || !eventDate) return;

    const payload = {
      event_name: eventScope === 'GLOBAL' ? null : eventName,
      event_date: eventDate,
      event_type: eventType as any,
      description: eventDesc,
      impact_multiplier: eventImpact,
      spend_amount: 0,
    };

    if (editingEventId) {
      await updateMarketingEvent(editingEventId, payload);
    } else {
      await addMarketingEvent(payload);
    }

    resetEventForm();
    fetchData();
    onRefresh();
  };

  const startEditEvent = (evt: MarketingEvent) => {
    setEditingEventId(evt.id);
    setEventDesc(evt.description);
    setEventDate(evt.event_date);
    setEventType(evt.event_type);
    setEventImpact(evt.impact_multiplier);
    setEventScope(evt.event_name ? 'LOCAL' : 'GLOBAL');
  };

  const resetRuleForm = () => {
    setEditingRuleId(null);
    setRuleText('');
    setRuleCategory('TIMING');
    setRuleImpact(1.0);
    setRuleScope('GLOBAL');
  };

  const handleSaveRule = async () => {
    if (!ruleText) return;

    const payload = {
      category: ruleCategory,
      rule_text: ruleText,
      weight_impact: ruleImpact,
      event_name: ruleScope === 'GLOBAL' ? null : eventName,
    };

    if (editingRuleId) {
      await updateForecastingRule(editingRuleId, payload);
    } else {
      await addForecastingRule(payload);
    }

    resetRuleForm();
    fetchData();
    onRefresh();
  };

  const startEditRule = (rule: ForecastingRule) => {
    setEditingRuleId(rule.id);
    setRuleText(rule.rule_text);
    setRuleCategory(rule.category);
    setRuleImpact(rule.weight_impact);
    setRuleScope(rule.event_name ? 'LOCAL' : 'GLOBAL');
  };

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-slate-950/90 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative bg-slate-900 border border-indigo-500/30 w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-in zoom-in duration-200 overflow-hidden">
        {/* HEADER TABS */}
        <div className="flex items-center px-6 pt-6 pb-0 border-b border-white/5 bg-slate-900 sticky top-0 z-10 gap-6">
          <h2 className="text-xl font-black text-white mr-auto flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-indigo-500" />
            Intelligence Hub
          </h2>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-4 text-sm font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${activeTab === 'timeline' ? 'border-indigo-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
          >
            <Calendar className="w-4 h-4" /> Marketing Timeline
          </button>
          <button
            onClick={() => setActiveTab('rules')}
            className={`pb-4 text-sm font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all ${activeTab === 'rules' ? 'border-emerald-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
          >
            <Globe className="w-4 h-4" /> Algorithm Rules
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-8 bg-[#0B0F19]">
          {activeTab === 'timeline' ? (
            <div className="space-y-8">
              {/* --- EVENT FORM --- */}
              <div
                className={`p-5 rounded-xl border transition-all ${editingEventId ? 'bg-indigo-900/10 border-indigo-500/50 shadow-[0_0_20px_rgba(99,102,241,0.1)]' : 'bg-slate-800/30 border-white/5'}`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {editingEventId ? (
                      <Edit2 className="w-4 h-4 text-indigo-400" />
                    ) : (
                      <Plus className="w-4 h-4 text-slate-400" />
                    )}
                    {editingEventId ? 'Edit Event' : 'Add New Event'}
                  </h3>
                  {editingEventId && (
                    <button
                      onClick={resetEventForm}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-indigo-500 [color-scheme:dark]"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Press Release"
                      value={eventDesc}
                      onChange={(e) => setEventDesc(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-indigo-500 placeholder:text-slate-600"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Type
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) => setEventType(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                    >
                      <option value="MEDIA">Paid Media</option>
                      <option value="PRESS">Press/PR</option>
                      <option value="CAST">Cast Announce</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label
                      className="block text-[10px] font-bold text-slate-500 uppercase mb-1"
                      title="1.0 = Neutral, 1.2 = 20% Boost"
                    >
                      Impact (x)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="1.2"
                      value={eventImpact}
                      onChange={(e) =>
                        setEventImpact(parseFloat(e.target.value))
                      }
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Scope
                    </label>
                    <div className="flex gap-2">
                      <div className="flex bg-slate-900 rounded-lg border border-white/10 p-1 flex-1">
                        <button
                          onClick={() => setEventScope('LOCAL')}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold rounded py-1 transition-colors ${eventScope === 'LOCAL' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          <MapPin className="w-3 h-3" />
                          This Show
                        </button>
                        <button
                          onClick={() => setEventScope('GLOBAL')}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold rounded py-1 transition-colors ${eventScope === 'GLOBAL' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          <Globe className="w-3 h-3" />
                          Global
                        </button>
                      </div>
                      <button
                        onClick={handleSaveEvent}
                        className={`w-10 flex items-center justify-center rounded-lg shadow-lg transition-all ${editingEventId ? 'bg-indigo-500 hover:bg-indigo-400' : 'bg-white hover:bg-slate-200'} text-slate-900`}
                      >
                        {editingEventId ? (
                          <Save className="w-4 h-4 text-white" />
                        ) : (
                          <Plus className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- EVENT LIST --- */}
              <div className="space-y-3">
                {events.length === 0 && (
                  <div className="text-center text-slate-500 py-10">
                    No events scheduled. Add one above.
                  </div>
                )}

                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all hover:border-white/10 group ${editingEventId === evt.id ? 'bg-indigo-900/10 border-indigo-500/30' : 'bg-slate-900/50 border-white/5'}`}
                  >
                    <div className="flex items-center gap-6">
                      <div className="text-center w-14 flex-shrink-0">
                        <div className="text-[10px] text-slate-500 uppercase font-bold">
                          {new Date(evt.event_date).toLocaleString('default', {
                            month: 'short',
                          })}
                        </div>
                        <div className="text-xl font-black text-white leading-none">
                          {new Date(evt.event_date).getDate()}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-slate-200">
                            {evt.description}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase flex items-center gap-1 ${!evt.event_name ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'}`}
                          >
                            {!evt.event_name ? (
                              <Globe className="w-2 h-2" />
                            ) : (
                              <MapPin className="w-2 h-2" />
                            )}
                            {!evt.event_name ? 'Global' : 'Local'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-slate-500 font-mono">
                          <span className="bg-slate-950 px-2 py-0.5 rounded text-indigo-300">
                            {evt.event_type}
                          </span>
                          <span>
                            Impact:{' '}
                            <strong className="text-white">
                              {evt.impact_multiplier}x
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEditEvent(evt)}
                        className="p-2 bg-slate-800 hover:bg-indigo-600 text-slate-400 hover:text-white rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          deleteMarketingEvent(evt.id).then(fetchData)
                        }
                        className="p-2 bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* --- RULE FORM --- */}
              <div
                className={`p-5 rounded-xl border transition-all ${editingRuleId ? 'bg-emerald-900/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'bg-slate-800/30 border-white/5'}`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {editingRuleId ? (
                      <Edit2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Plus className="w-4 h-4 text-slate-400" />
                    )}
                    {editingRuleId ? 'Edit Rule' : 'Add New Rule'}
                  </h3>
                  {editingRuleId && (
                    <button
                      onClick={resetRuleForm}
                      className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                  <div className="md:col-span-3">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Category
                    </label>
                    <select
                      value={ruleCategory}
                      onChange={(e) => setRuleCategory(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                    >
                      <option value="TIMING">Timing Curve</option>
                      <option value="SEASONALITY">Seasonality</option>
                      <option value="CALENDAR">Calendar (DOW)</option>
                      <option value="PERFORMANCE">Performance</option>
                    </select>
                  </div>
                  <div className="md:col-span-5">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Sales dip on Tuesdays"
                      value={ruleText}
                      onChange={(e) => setRuleText(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none focus:border-emerald-500 placeholder:text-slate-600"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Weight
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      placeholder="1.0"
                      value={ruleImpact}
                      onChange={(e) =>
                        setRuleImpact(parseFloat(e.target.value))
                      }
                      className="w-full bg-slate-900 border border-white/10 rounded-lg px-3 py-2 text-white text-sm outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Scope
                    </label>
                    <div className="flex gap-2">
                      <div className="flex bg-slate-900 rounded-lg border border-white/10 p-1 flex-1">
                        <button
                          onClick={() => setRuleScope('LOCAL')}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold rounded py-1 transition-colors ${ruleScope === 'LOCAL' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          <MapPin className="w-3 h-3" /> Local
                        </button>
                        <button
                          onClick={() => setRuleScope('GLOBAL')}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold rounded py-1 transition-colors ${ruleScope === 'GLOBAL' ? 'bg-emerald-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
                        >
                          <Globe className="w-3 h-3" /> Global
                        </button>
                      </div>
                      <button
                        onClick={handleSaveRule}
                        className={`w-10 flex items-center justify-center rounded-lg shadow-lg transition-all ${editingRuleId ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-white hover:bg-slate-200'} text-slate-900`}
                      >
                        {editingRuleId ? (
                          <Save className="w-4 h-4 text-white" />
                        ) : (
                          <Plus className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- RULE LIST --- */}
              <div className="grid grid-cols-1 gap-3">
                {rules.map((rule) => (
                  <div
                    key={rule.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all hover:border-white/10 group ${editingRuleId === rule.id ? 'bg-emerald-900/10 border-emerald-500/30' : 'bg-slate-900/50 border-white/5'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider w-28 text-center bg-slate-950 text-slate-400 border border-white/5`}
                      >
                        {rule.category}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-200 text-sm">
                            {rule.rule_text}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-1.5 py-0.5 rounded border uppercase flex items-center gap-1 ${!rule.event_name ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'}`}
                          >
                            {!rule.event_name ? (
                              <Globe className="w-2 h-2" />
                            ) : (
                              <MapPin className="w-2 h-2" />
                            )}
                            {!rule.event_name ? 'Global' : 'Local'}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 font-mono mt-1">
                          Weight:{' '}
                          <strong className="text-white">
                            {rule.weight_impact}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => startEditRule(rule)}
                        className="p-2 bg-slate-800 hover:bg-emerald-600 text-slate-400 hover:text-white rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() =>
                          deleteForecastingRule(rule.id).then(fetchData)
                        }
                        className="p-2 bg-slate-800 hover:bg-red-600 text-slate-400 hover:text-white rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-white/5 bg-slate-900 flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-white hover:bg-slate-200 text-slate-900 font-bold rounded-xl transition-colors shadow-lg"
          >
            Done
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default IntelligenceManager;
