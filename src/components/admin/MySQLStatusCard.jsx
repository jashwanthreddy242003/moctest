import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import React, { useState, useEffect } from 'react';
import { Database, CheckCircle2, AlertCircle, RefreshCw, Download, Terminal, Code } from 'lucide-react';
import { apiFetch } from '../../api';
export const MySQLStatusCard = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initLoading, setInitLoading] = useState(false);
  const [initMessage, setInitMessage] = useState('');
  const [showSqlModal, setShowSqlModal] = useState(false);
  const [sqlContent, setSqlContent] = useState('');
  const checkDbStatus = async () => {
    setLoading(true);
    try {
      const res = await apiFetch('/api/db-status');
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || data.error || `Database status failed (HTTP ${res.status}).`);
      setStatus(data);
    } catch (err) {
      setStatus({
        connected: false,
        error: err.message || 'Backend API unreachable or offline'
      });
    } finally {
      setLoading(false);
    }
  };
  const handleInitDb = async () => {
    setInitLoading(true);
    setInitMessage('');
    try {
      const res = await apiFetch('/api/db/init', {
        method: 'POST'
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setInitMessage('Tables initialized in MySQL successfully!');
        checkDbStatus();
      } else {
        setInitMessage(data.error || 'Failed to initialize tables');
      }
    } catch (err) {
      setInitMessage(err.message || 'Initialization request failed');
    } finally {
      setInitLoading(false);
    }
  };
  const handleDownloadSchemaSql = () => {
    window.location.href = '/api/db/schema-sql';
  };
  const handleViewSql = async () => {
    try {
      const res = await apiFetch('/api/db/schema-sql');
      if (!res.ok) throw new Error(`Schema request failed (HTTP ${res.status}).`);
      const text = await res.text();
      setSqlContent(text);
      setShowSqlModal(true);
    } catch {
      alert('Could not fetch schema.sql.');
    }
  };
  useEffect(() => {
    checkDbStatus();
  }, []);
  return _jsxs("div", {
    className: "bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4",
    children: [_jsxs("div", {
      className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4",
      children: [_jsxs("div", {
        className: "flex items-center gap-3",
        children: [_jsx("div", {
          className: "w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200/60 shadow-2xs",
          children: _jsx(Database, {
            className: "w-5 h-5"
          })
        }), _jsxs("div", {
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsx("h2", {
              className: "text-sm font-bold text-slate-900",
              children: "MySQL Database Configuration"
            }), loading ? _jsx("span", {
              className: "text-[11px] font-semibold text-slate-400 animate-pulse",
              children: "Checking..."
            }) : status?.connected ? _jsxs("span", {
              className: "px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-1",
              children: [_jsx(CheckCircle2, {
                className: "w-3 h-3"
              }), " Live Connected"]
            }) : _jsxs("span", {
              className: "px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1",
              children: [_jsx(AlertCircle, {
                className: "w-3 h-3"
              }), " Configured (Local Mode)"]
            })]
          }), _jsxs("p", {
            className: "text-xs text-slate-500 mt-0.5",
            children: ["Target: ", _jsxs("code", {
              className: "font-bold text-slate-700",
              children: [status?.user || 'Unavailable', "@", status?.host || 'Unavailable', ":", status?.port || '-', "/", status?.database || 'Unavailable']
            })]
          })]
        })]
      }), _jsxs("div", {
        className: "flex items-center gap-2",
        children: [_jsxs("button", {
          onClick: checkDbStatus,
          disabled: loading,
          className: "p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center gap-1.5 transition-colors",
          title: "Recheck MySQL connection",
          children: [_jsx(RefreshCw, {
            className: `w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`
          }), _jsx("span", {
            className: "hidden sm:inline",
            children: "Test Connection"
          })]
        }), _jsxs("button", {
          onClick: handleDownloadSchemaSql,
          className: "px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition-colors",
          title: "Download SQL schema for creating tables",
          children: [_jsx(Code, {
            className: "w-3.5 h-3.5 text-slate-600"
          }), _jsx("span", {
            children: "schema.sql"
          })]
        })]
      })]
    }), _jsxs("div", {
      className: "grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs",
      children: [_jsxs("div", {
        className: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1",
        children: [_jsx("div", {
          className: "text-slate-400 text-[10px] font-bold uppercase tracking-wider",
          children: "Host & Port"
        }), _jsxs("div", {
          className: "font-mono font-bold text-slate-900",
          children: [status?.host || 'Unavailable', ":", status?.port || '-']
        })]
      }), _jsxs("div", {
        className: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1",
        children: [_jsx("div", {
          className: "text-slate-400 text-[10px] font-bold uppercase tracking-wider",
          children: "Database"
        }), _jsx("div", {
          className: "font-mono font-bold text-blue-700",
          children: status?.database || 'Unavailable'
        })]
      }), _jsxs("div", {
        className: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1",
        children: [_jsx("div", {
          className: "text-slate-400 text-[10px] font-bold uppercase tracking-wider",
          children: "User"
        }), _jsx("div", {
          className: "font-mono font-bold text-slate-900",
          children: status?.user || 'Unavailable'
        })]
      }), _jsxs("div", {
        className: "p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1",
        children: [_jsx("div", {
          className: "text-slate-400 text-[10px] font-bold uppercase tracking-wider",
          children: "Sync State"
        }), _jsx("div", {
          className: "font-semibold text-emerald-700 flex items-center gap-1",
          children: _jsx("span", {
            children: "Dual-Write Cache"
          })
        })]
      })]
    }), _jsxs("div", {
      className: "p-4 rounded-xl bg-slate-900 text-white text-xs space-y-3 shadow-xs",
      children: [_jsx("div", {
        className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2",
        children: _jsxs("div", {
          className: "font-bold flex items-center gap-2 text-sm text-blue-400",
          children: [_jsx(Terminal, {
            className: "w-4 h-4 text-emerald-400 shrink-0"
          }), _jsx("span", {
            children: "VS Code Quick Start Guide (Run with your local MySQL)"
          })]
        })
      }), _jsxs("div", {
        className: "grid grid-cols-1 md:grid-cols-3 gap-3 pt-1",
        children: [_jsxs("div", {
          className: "p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 space-y-1",
          children: [_jsx("div", {
            className: "text-blue-300 font-bold text-[11px]",
            children: "Step 1: Verify the connection"
          }), _jsx("p", {
            className: "text-slate-300 text-[11px] leading-relaxed",
            children: "Confirm the live connection and database target shown above before managing platform data."
          })]
        }), _jsxs("div", {
          className: "p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 space-y-1",
          children: [_jsx("div", {
            className: "text-blue-300 font-bold text-[11px]",
            children: "Step 2: Create MySQL Tables"
          }), _jsxs("p", {
            className: "text-slate-300 text-[11px] leading-relaxed",
            children: ["Open terminal in VS Code (", _jsx("code", {
              className: "text-amber-300",
              children: "Ctrl + ~"
            }), ") and run:"]
          }), _jsx("code", {
            className: "block bg-slate-950 p-1.5 rounded text-[10.5px] text-emerald-400 font-mono",
            children: "mysql -u root -p < schema.sql"
          })]
        }), _jsxs("div", {
          className: "p-2.5 rounded-lg bg-slate-800/80 border border-slate-700 space-y-1",
          children: [_jsx("div", {
            className: "text-blue-300 font-bold text-[11px]",
            children: "Step 3: Install & Start"
          }), _jsx("p", {
            className: "text-slate-300 text-[11px] leading-relaxed",
            children: "Run these commands in VS Code terminal:"
          }), _jsx("code", {
            className: "block bg-slate-950 p-1.5 rounded text-[10.5px] text-emerald-400 font-mono",
            children: "npm install && npm run dev"
          })]
        })]
      }), _jsxs("div", {
        className: "text-slate-400 text-[11px] flex items-center justify-between pt-1",
        children: [_jsxs("span", {
          children: ["Target database: ", _jsx("code", {
            className: "text-amber-300 font-bold",
            children: "root@localhost:3306/mocktest_platform"
          })]
        }), _jsxs("span", {
          children: ["Opens on: ", _jsx("code", {
            className: "text-emerald-400 font-bold",
            children: "http://localhost:5173"
          })]
        })]
      })]
    }), initMessage && _jsx("div", {
      className: `p-3 rounded-xl text-xs font-semibold ${initMessage.includes('successfully') ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'}`,
      children: initMessage
    }), showSqlModal && _jsx("div", {
      className: "fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4",
      children: _jsxs("div", {
        className: "bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[85vh] flex flex-col",
        children: [_jsxs("div", {
          className: "flex items-center justify-between border-b border-slate-100 pb-3",
          children: [_jsxs("div", {
            className: "flex items-center gap-2",
            children: [_jsx(Database, {
              className: "w-5 h-5 text-blue-600"
            }), _jsx("h3", {
              className: "font-bold text-slate-900 text-sm",
              children: "schema.sql (MySQL DDL Script)"
            })]
          }), _jsx("button", {
            onClick: () => setShowSqlModal(false),
            className: "text-slate-400 hover:text-slate-700 font-bold p-1",
            children: "\u2715"
          })]
        }), _jsx("pre", {
          className: "p-4 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-auto flex-1 select-all border border-slate-800",
          children: sqlContent
        }), _jsxs("div", {
          className: "flex justify-between items-center pt-2",
          children: [_jsx("span", {
            className: "text-[11px] text-slate-500",
            children: "Run in MySQL CLI or phpMyAdmin"
          }), _jsxs("button", {
            onClick: handleDownloadSchemaSql,
            className: "px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs",
            children: [_jsx(Download, {
              className: "w-3.5 h-3.5"
            }), " Download File"]
          })]
        })]
      })
    })]
  });
};
