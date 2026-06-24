import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
import { 
  Play, 
  Plus, 
  Trash2, 
  Folder, 
  Settings, 
  ChevronRight, 
  Clock, 
  Globe, 
  Database,
  AlignLeft,
  Braces,
  AlertCircle,
  CheckCircle2,
  Lock,
  Copy,
  Zap
} from 'lucide-preact';

// --- TYPES & INTERFACES ---

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

interface KeyValue {
  id: string;
  key: string;
  value: string;
  enabled: boolean;
}

interface RequestDraft {
  id: string;
  name: string;
  method: HttpMethod;
  url: string;
  queryParams: KeyValue[];
  headers: KeyValue[];
  body: string;
}

interface ResponseData {
  status: number;
  statusText: string;
  time: number; // ms
  size: number; // bytes
  headers: Record<string, string>;
  data: any;
  error?: string;
}

// --- UTILITIES ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const formatBytes = (bytes: number, decimals = 2) => {
  if (!+bytes) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
};

// Custom JSON Syntax Highlighter (No external libs)
const highlightJson = (json: any): string => {
  if (!json) return '';
  let jsonStr = typeof json !== 'string' ? JSON.stringify(json, null, 2) : json;
  
  // Regex to match JSON parts
  jsonStr = jsonStr.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return jsonStr.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, (match) => {
    let cls = 'json-number';
    if (/^"/.test(match)) {
      if (/:$/.test(match)) {
        cls = 'json-key';
        return `<span class="${cls}">${match.replace(/:$/, '')}</span>:`;
      } else {
        cls = 'json-string';
      }
    } else if (/true|false/.test(match)) {
      cls = 'json-boolean';
    } else if (/null/.test(match)) {
      cls = 'json-null';
    }
    return `<span class="${cls}">${match}</span>`;
  });
};

// --- MOCK INITIAL STATE ---

const DEFAULT_REQUESTS: RequestDraft[] = [
  {
    id: 'req_1',
    name: 'Get User Profile',
    method: 'GET',
    url: 'https://jsonplaceholder.typicode.com/users/1',
    queryParams: [{ id: 'q1', key: 'expand', value: 'true', enabled: false }],
    headers: [
      { id: 'h1', key: 'Accept', value: 'application/json', enabled: true },
      { id: 'h2', key: 'Authorization', value: 'Bearer token123', enabled: false }
    ],
    body: ''
  },
  {
    id: 'req_2',
    name: 'Create Post',
    method: 'POST',
    url: 'https://jsonplaceholder.typicode.com/posts',
    queryParams: [],
    headers: [
      { id: 'h3', key: 'Content-Type', value: 'application/json', enabled: true }
    ],
    body: '{\n  "title": "foo",\n  "body": "bar",\n  "userId": 1\n}'
  }
];

// --- REUSABLE COMPONENTS ---

// 1. Key-Value Grid Editor (for Headers and Query Params)
const KeyValueGrid = ({ items, onChange }: { items: KeyValue[], onChange: (items: KeyValue[]) => void }) => {
  
  const handleUpdate = (id: string, field: keyof KeyValue, value: any) => {
    onChange(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const handleAdd = () => {
    onChange([...items, { id: generateId(), key: '', value: '', enabled: true }]);
  };

  const handleRemove = (id: string) => {
    onChange(items.filter(item => item.id !== id));
  };

  return (
    <div className="w-full border border-zinc-800 rounded-lg overflow-hidden bg-zinc-900/50">
      <div className="flex border-b border-zinc-800 bg-zinc-900 px-2 py-1.5 text-xs font-semibold text-zinc-500 uppercase">
        <div className="w-10"></div>
        <div className="flex-1 px-2 border-r border-zinc-800">Key</div>
        <div className="flex-1 px-2">Value</div>
        <div className="w-10"></div>
      </div>
      
      <div className="flex flex-col">
        {items.map((item) => (
          <div key={item.id} className="flex group border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors">
            <div className="w-10 flex items-center justify-center border-r border-zinc-800/50">
              <input 
                type="checkbox" 
                checked={item.enabled}
                onChange={(e) => handleUpdate(item.id, 'enabled', (e.target as HTMLInputElement).checked)}
                className="rounded bg-zinc-950 border-zinc-700 text-indigo-500 focus:ring-indigo-500 focus:ring-offset-zinc-900"
              />
            </div>
            <div className="flex-1 border-r border-zinc-800/50">
              <input 
                type="text" 
                value={item.key}
                placeholder="Key"
                onInput={(e: any) => handleUpdate(item.id, 'key', e.target.value)}
                className={`w-full bg-transparent px-3 py-1.5 text-sm outline-none font-mono ${!item.enabled && 'opacity-50 line-through text-zinc-500'}`}
              />
            </div>
            <div className="flex-1">
              <input 
                type="text" 
                value={item.value}
                placeholder="Value"
                onInput={(e: any) => handleUpdate(item.id, 'value', e.target.value)}
                className={`w-full bg-transparent px-3 py-1.5 text-sm outline-none font-mono ${!item.enabled && 'opacity-50'}`}
              />
            </div>
            <div className="w-10 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleRemove(item.id)} className="text-zinc-500 hover:text-rose-400">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-1">
        <button onClick={handleAdd} className="w-full py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800 rounded transition-colors flex items-center justify-center gap-1">
          <Plus className="w-3 h-3" /> Add Row
        </button>
      </div>
    </div>
  );
};


// --- MAIN APP COMPONENT ---

export function App() {
  const [requests, setRequests] = useState<RequestDraft[]>(DEFAULT_REQUESTS);
  const [activeId, setActiveId] = useState<string>(DEFAULT_REQUESTS[0].id);
  const [responses, setResponses] = useState<Record<string, ResponseData>>({});
  
  // UI State
  const [reqTab, setReqTab] = useState<'params' | 'headers' | 'body'>('params');
  const [resTab, setResTab] = useState<'body' | 'headers'>('body');
  const [isLoading, setIsLoading] = useState(false);

  // Computed Active Request
  const activeReq = requests.find(r => r.id === activeId) || requests[0];
  const activeRes = responses[activeId];

  // --- ACTIONS ---

  const updateActiveReq = (updates: Partial<RequestDraft>) => {
    setRequests(reqs => reqs.map(r => r.id === activeId ? { ...r, ...updates } : r));
  };

  const createNewRequest = () => {
    const newReq: RequestDraft = {
      id: generateId(),
      name: 'Untitled Request',
      method: 'GET',
      url: '',
      queryParams: [],
      headers: [],
      body: ''
    };
    setRequests([...requests, newReq]);
    setActiveId(newReq.id);
  };

  const executeRequest = async () => {
    if (!activeReq.url) return;
    setIsLoading(true);

    const startTime = performance.now();
    let urlObj: URL;
    
    try {
      // Build URL with Query Params
      urlObj = new URL(activeReq.url);
      activeReq.queryParams.filter(q => q.enabled && q.key).forEach(q => {
        urlObj.searchParams.append(q.key, q.value);
      });
    } catch (e) {
      setResponses({ ...responses, [activeId]: { status: 0, statusText: 'Invalid URL', time: 0, size: 0, headers: {}, data: null, error: 'Failed to parse URL.' } });
      setIsLoading(false);
      return;
    }

    // Build Headers
    const fetchHeaders: Record<string, string> = {};
    activeReq.headers.filter(h => h.enabled && h.key).forEach(h => {
      fetchHeaders[h.key] = h.value;
    });

    const fetchOptions: RequestInit = {
      method: activeReq.method,
      headers: fetchHeaders,
    };

    // Attach body if applicable
    if (['POST', 'PUT', 'PATCH'].includes(activeReq.method) && activeReq.body) {
      fetchOptions.body = activeReq.body;
      if (!fetchHeaders['Content-Type']) {
        fetchHeaders['Content-Type'] = 'application/json'; // Default assumption
      }
    }

    try {
      const res = await fetch(urlObj.toString(), fetchOptions);
      const endTime = performance.now();
      
      // Parse Headers
      const resHeaders: Record<string, string> = {};
      res.headers.forEach((value, key) => { resHeaders[key] = value; });

      // Parse Body
      const textData = await res.text();
      const sizeBytes = new Blob([textData]).size;
      
      let parsedData: any = textData;
      try {
        parsedData = JSON.parse(textData);
      } catch (e) { /* keep as text if not json */ }

      setResponses({
        ...responses,
        [activeId]: {
          status: res.status,
          statusText: res.statusText,
          time: Math.round(endTime - startTime),
          size: sizeBytes,
          headers: resHeaders,
          data: parsedData
        }
      });
    } catch (err: any) {
      const endTime = performance.now();
      setResponses({
        ...responses,
        [activeId]: {
          status: 0,
          statusText: 'Network Error',
          time: Math.round(endTime - startTime),
          size: 0,
          headers: {},
          data: null,
          error: err.message || 'CORS policy block or DNS failure.'
        }
      });
    } finally {
      setIsLoading(false);
      setResTab('body');
    }
  };

  // --- RENDER HELPERS ---

  const getMethodColor = (method: HttpMethod) => {
    switch(method) {
      case 'GET': return 'text-emerald-400';
      case 'POST': return 'text-amber-400';
      case 'PUT': return 'text-blue-400';
      case 'PATCH': return 'text-indigo-400';
      case 'DELETE': return 'text-rose-400';
      default: return 'text-zinc-400';
    }
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return 'text-emerald-400';
    if (status >= 300 && status < 400) return 'text-blue-400';
    if (status >= 400 && status < 500) return 'text-amber-400';
    if (status >= 500) return 'text-rose-400';
    return 'text-rose-500';
  };

  return (
    <div className="flex h-screen bg-zinc-950 font-sans selection:bg-indigo-500/30">
      
      {/* 1. LEFT SIDEBAR (Collections / History) */}
      <aside className="w-64 border-r border-zinc-800/60 flex flex-col bg-zinc-950/80 z-20 shrink-0">
        <div className="h-12 flex items-center px-4 border-b border-zinc-800/60 justify-between">
          <div className="flex items-center gap-2 text-zinc-100 font-semibold tracking-tight">
            <Globe className="w-5 h-5 text-indigo-500" />
            NexusAPI
          </div>
          <button onClick={createNewRequest} className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors">
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          <div className="px-3 py-1.5 text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1">
            <Folder className="w-3 h-3" /> My Workspace
          </div>
          <div className="mt-1 space-y-0.5 px-2">
            {requests.map(req => (
              <button
                key={req.id}
                onClick={() => setActiveId(req.id)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-sm text-left transition-colors ${
                  activeId === req.id ? 'bg-indigo-500/10 text-indigo-300' : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                }`}
              >
                <span className={`text-[10px] font-bold w-10 shrink-0 ${getMethodColor(req.method)}`}>{req.method}</span>
                <span className="truncate">{req.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 border-t border-zinc-800/60 flex items-center gap-2 text-xs text-zinc-500">
          <Settings className="w-4 h-4" /> Workspace Settings
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#09090b]">
        
        {/* Top HTTP Toolbar */}
        <header className="h-14 px-4 flex items-center gap-3 border-b border-zinc-800/60 bg-zinc-950 shrink-0">
          
          {/* Method Selector */}
          <div className="relative shrink-0">
            <select 
              value={activeReq.method}
              onChange={(e: any) => updateActiveReq({ method: e.target.value as HttpMethod })}
              className={`appearance-none bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-lg pl-3 pr-8 py-2 text-sm font-bold outline-none cursor-pointer ${getMethodColor(activeReq.method)}`}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PUT">PUT</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>
            <ChevronRight className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 rotate-90 text-zinc-500 pointer-events-none" />
          </div>

          {/* URL Input */}
          <div className="flex-1 flex items-center bg-zinc-900 border border-zinc-800 rounded-lg focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 overflow-hidden transition-all">
            <div className="px-3 text-zinc-500 bg-zinc-900/50 border-r border-zinc-800"><Lock className="w-4 h-4" /></div>
            <input 
              type="text" 
              value={activeReq.url}
              onInput={(e: any) => updateActiveReq({ url: e.target.value })}
              placeholder="https://api.example.com/v1/endpoint"
              className="flex-1 bg-transparent px-3 py-2 text-sm text-zinc-100 outline-none font-mono placeholder:text-zinc-600"
            />
          </div>

          {/* Send Button */}
          <button 
            onClick={executeRequest}
            disabled={isLoading || !activeReq.url}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white px-6 py-2 rounded-lg text-sm font-bold shadow-lg shadow-indigo-600/20 transition-all active:scale-95 shrink-0"
          >
            {isLoading ? <Zap className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4 fill-current" />}
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </header>

        {/* Workspace Split Panes */}
        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          
          {/* PANEl 1: Request Config */}
          <div className="flex-1 flex flex-col border-b lg:border-b-0 lg:border-r border-zinc-800/60 overflow-hidden">
            
            {/* Request Name Editor */}
            <div className="px-4 py-3 border-b border-zinc-800/60 flex items-center bg-zinc-900/20">
              <input 
                type="text" 
                value={activeReq.name}
                onInput={(e: any) => updateActiveReq({ name: e.target.value })}
                className="bg-transparent outline-none text-base font-semibold text-zinc-200 w-full placeholder:text-zinc-600"
                placeholder="Request Name"
              />
            </div>

            {/* Request Tabs */}
            <div className="flex items-center px-4 border-b border-zinc-800/60 bg-zinc-950">
              {[
                { id: 'params', label: 'Params', icon: Database, count: activeReq.queryParams.filter(q=>q.key).length },
                { id: 'headers', label: 'Headers', icon: AlignLeft, count: activeReq.headers.filter(h=>h.key).length },
                { id: 'body', label: 'Body', icon: Braces }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setReqTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                    reqTab === tab.id ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className="ml-1 text-[10px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded-full">{tab.count}</span>
                  )}
                </button>
              ))}
            </div>

            {/* Request Editor Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#09090b]">
              {reqTab === 'params' && (
                <div className="max-w-4xl">
                  <p className="text-xs text-zinc-500 mb-3">Query Parameters are automatically appended to the URL.</p>
                  <KeyValueGrid items={activeReq.queryParams} onChange={(items) => updateActiveReq({ queryParams: items })} />
                </div>
              )}
              {reqTab === 'headers' && (
                <div className="max-w-4xl">
                  <p className="text-xs text-zinc-500 mb-3">HTTP Headers sent with the request.</p>
                  <KeyValueGrid items={activeReq.headers} onChange={(items) => updateActiveReq({ headers: items })} />
                </div>
              )}
              {reqTab === 'body' && (
                <div className="h-full flex flex-col">
                  {['GET', 'DELETE'].includes(activeReq.method) && (
                    <div className="mb-3 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-lg text-xs flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      Body payloads are typically ignored for {activeReq.method} requests.
                    </div>
                  )}
                  <textarea 
                    value={activeReq.body}
                    onInput={(e: any) => updateActiveReq({ body: e.target.value })}
                    placeholder="{\n  &quot;key&quot;: &quot;value&quot;\n}"
                    className="flex-1 w-full bg-[#0f0f13] border border-zinc-800 rounded-lg p-4 font-mono text-sm text-zinc-300 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 resize-none transition-all shadow-inner"
                    spellcheck={false}
                  />
                </div>
              )}
            </div>
          </div>

          {/* PANEL 2: Response View */}
          <div className="flex-1 flex flex-col bg-[#09090b] overflow-hidden">
            
            {/* Response Header / Stats */}
            <div className="px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/20 min-h-[49px] flex items-center justify-between">
              {activeRes ? (
                <>
                  <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-1.5 font-bold ${getStatusColor(activeRes.status)}`}>
                      {activeRes.status >= 200 && activeRes.status < 300 ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                      {activeRes.status} {activeRes.statusText}
                    </div>
                    <div className="h-4 w-px bg-zinc-800" />
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
                      <Clock className="w-3.5 h-3.5" /> {activeRes.time} ms
                    </div>
                    <div className="h-4 w-px bg-zinc-800" />
                    <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
                      <Database className="w-3.5 h-3.5" /> {formatBytes(activeRes.size)}
                    </div>
                  </div>
                  <button className="text-zinc-500 hover:text-zinc-300 transition-colors" title="Copy Response">
                    <Copy className="w-4 h-4" />
                  </button>
                </>
              ) : (
                <div className="text-sm font-medium text-zinc-500">Response Data</div>
              )}
            </div>

            {/* Response Tabs */}
            <div className="flex items-center px-4 border-b border-zinc-800/60 bg-zinc-950">
              <button
                onClick={() => setResTab('body')}
                disabled={!activeRes}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  resTab === 'body' && activeRes ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300 disabled:opacity-50'
                }`}
              >
                Body
              </button>
              <button
                onClick={() => setResTab('headers')}
                disabled={!activeRes}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
                  resTab === 'headers' && activeRes ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-zinc-500 hover:text-zinc-300 disabled:opacity-50'
                }`}
              >
                Headers
                {activeRes?.headers && (
                  <span className="ml-1 text-[10px] bg-zinc-800 text-zinc-300 px-1.5 py-0.5 rounded-full">{Object.keys(activeRes.headers).length}</span>
                )}
              </button>
            </div>

            {/* Response Viewer Area */}
            <div className="flex-1 overflow-y-auto p-4 bg-[#0f0f13] relative">
              
              {!activeRes && !isLoading && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-600">
                  <Play className="w-12 h-12 mb-4 opacity-20" />
                  <p className="text-sm font-medium">Enter a URL and hit Send to get a response</p>
                  <p className="text-xs opacity-70 mt-1 max-w-xs text-center">Note: Browser CORS policies apply. Use public APIs like JSONPlaceholder for testing.</p>
                </div>
              )}

              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center text-indigo-500">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-500"></div>
                </div>
              )}

              {activeRes && !isLoading && (
                <>
                  {activeRes.error ? (
                    <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 font-mono text-sm whitespace-pre-wrap">
                      <span className="font-bold flex items-center gap-2 mb-2"><AlertCircle className="w-4 h-4"/> Error Executing Request</span>
                      {activeRes.error}
                    </div>
                  ) : (
                    <>
                      {resTab === 'body' && (
                        <pre 
                          className="font-mono text-sm whitespace-pre-wrap break-all focus:outline-none"
                          dangerouslySetInnerHTML={{ __html: highlightJson(activeRes.data) }}
                        />
                      )}
                      
                      {resTab === 'headers' && (
                        <div className="font-mono text-sm text-zinc-300 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                          {Object.entries(activeRes.headers).map(([k, v]) => (
                            <Fragment key={k}>
                              <div className="text-indigo-300 font-semibold text-right">{k}:</div>
                              <div className="break-all">{v}</div>
                            </Fragment>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
