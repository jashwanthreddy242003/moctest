import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import React, { useEffect, useRef, useState } from 'react';
import { LockKeyhole, Mail } from 'lucide-react';
import { useTestPlatform } from '../../context/TestPlatformContext';
export const LoginPage = () => {
  const {
    login,
    signup,
    loginWithGoogle,
    loginWithFacebook
  } = useTestPlatform();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const googleButtonRef = useRef(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const facebookAppId = import.meta.env.VITE_FACEBOOK_APP_ID;
  useEffect(() => {
    if (mode === 'signup' || !googleClientId || !googleButtonRef.current) return;
    const renderGoogleButton = () => {
      if (!window.google || !googleButtonRef.current) return;
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async response => {
          const loginError = await loginWithGoogle(response.credential);
          if (loginError) setError(loginError);
        }
      });
      googleButtonRef.current.replaceChildren();
      window.google.accounts.id.renderButton(googleButtonRef.current, {
        theme: 'outline',
        size: 'large',
        width: 360
      });
    };
    if (window.google) {
      renderGoogleButton();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = renderGoogleButton;
    document.head.appendChild(script);
    return () => {
      script.onload = null;
    };
  }, [googleClientId, loginWithGoogle, mode]);
  useEffect(() => {
    if (mode === 'signup' || !facebookAppId || window.FB) return;
    window.fbAsyncInit = () => window.FB?.init({
      appId: facebookAppId,
      cookie: true,
      xfbml: true,
      version: 'v19.0'
    });
    const script = document.createElement('script');
    script.src = 'https://connect.facebook.net/en_US/sdk.js';
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
    return () => {
      window.fbAsyncInit = undefined;
    };
  }, [facebookAppId, mode]);
  const handleFacebookLogin = () => {
    if (!facebookAppId) {
      setError('Facebook sign-in is not configured. Add VITE_FACEBOOK_APP_ID to the environment.');
      return;
    }
    if (!window.FB) {
      setError('Facebook sign-in is still loading. Please try again.');
      return;
    }
    window.FB.login(async response => {
      const accessToken = response.authResponse?.accessToken;
      if (!accessToken) {
        setError('Facebook sign-in was cancelled.');
        return;
      }
      const loginError = await loginWithFacebook(accessToken);
      if (loginError) setError(loginError);
    }, {
      scope: 'email'
    });
  };
  const handleSubmit = async event => {
    event.preventDefault();
    setError('');
    const submissionError = mode === 'signup'
      ? await signup(name, email, password)
      : await login(email, password);
    if (submissionError) setError(submissionError);
  };
  return _jsx("main", {
    className: "min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10",
    children: _jsxs("div", {
      className: "w-full max-w-4xl grid lg:grid-cols-[1fr_1.1fr] bg-white rounded-3xl overflow-hidden shadow-2xl",
      children: [_jsxs("section", {
        className: "hidden lg:flex flex-col justify-between bg-blue-600 text-white p-10",
        children: [_jsxs("div", {
          children: [_jsx("div", {
            className: "mb-8 flex h-24 w-full max-w-sm items-center overflow-hidden rounded-xl bg-white px-2",
            children: _jsx("img", {
              src: "/assets/mocktestpro-logo.png",
              alt: "MockTestPro",
              className: "w-full max-w-none translate-y-1"
            })
          }), _jsx("p", {
            className: "mt-4 text-white/80 leading-relaxed",
            children: "One account for focused practice, measurable progress, and confident performance."
          })]
        }), _jsx("a", {
          href: "/",
          className: "text-sm text-white/80 hover:text-white",
          children: "Back to home"
        })]
      }), _jsxs("section", {
        className: "p-6 sm:p-10",
        children: [_jsx("div", {
          className: "lg:hidden mb-8 flex h-12 w-48 items-center overflow-hidden",
          children: _jsx("img", {
            src: "/assets/mocktestpro-logo.png",
            alt: "MockTestPro",
            className: "w-full max-w-none translate-y-1"
          })
        }), _jsx("p", {
          className: "text-sm font-semibold uppercase tracking-wider text-blue-600",
          children: "MOCKTESTPRO ACCOUNT"
        }), _jsx("h2", {
          className: "text-3xl font-bold text-slate-900 mt-2",
          children: mode === 'login' ? 'Log in to continue' : 'Create your student account'
        }), _jsx("p", {
          className: "text-slate-500 mt-2 mb-8",
          children: "Use one login for students and administrators. Your access is detected automatically."
        }), _jsxs("form", {
          onSubmit: handleSubmit,
          className: "space-y-5",
          children: [mode === 'signup' && _jsxs("label", {
            className: "block",
            children: [_jsx("span", {
              className: "text-sm font-semibold text-slate-700",
              children: "Full name"
            }), _jsx("input", {
              required: true,
              value: name,
              onChange: event => setName(event.target.value),
              placeholder: "Your full name",
              className: "mt-2 w-full rounded-xl border border-slate-200 py-3 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            })]
          }), _jsxs("label", {
            className: "block",
            children: [_jsx("span", {
              className: "text-sm font-semibold text-slate-700",
              children: "Email address"
            }), _jsxs("span", {
              className: "relative block mt-2",
              children: [_jsx(Mail, {
                className: "absolute left-3 top-3.5 w-4 h-4 text-slate-400"
              }), _jsx("input", {
                required: true,
                type: "text",
                value: email,
                onChange: event => setEmail(event.target.value),
                placeholder: "you@example.com",
                className: "w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              })]
            })]
          }), _jsxs("label", {
            className: "block",
            children: [_jsx("span", {
              className: "text-sm font-semibold text-slate-700",
              children: "Password"
            }), _jsxs("span", {
              className: "relative block mt-2",
              children: [_jsx(LockKeyhole, {
                className: "absolute left-3 top-3.5 w-4 h-4 text-slate-400"
              }), _jsx("input", {
                required: true,
                type: "password",
                value: password,
                onChange: event => setPassword(event.target.value),
                placeholder: mode === 'signup' ? 'At least 6 characters' : 'Enter your password',
                className: "w-full rounded-xl border border-slate-200 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              })]
            })]
          }), error && _jsx("p", {
            className: "rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700",
            children: error
          }), _jsx("button", {
            type: "submit",
            className: "w-full rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white hover:bg-blue-700",
            children: mode === 'login' ? 'Log in' : 'Sign up'
          })]
        }), mode === 'login' && _jsxs(_Fragment, {
          children: [_jsxs("div", {
            className: "my-6 flex items-center gap-3 text-xs text-slate-400",
            children: [_jsx("span", {
              className: "h-px flex-1 bg-slate-200"
            }), "or", _jsx("span", {
              className: "h-px flex-1 bg-slate-200"
            })]
          }), googleClientId ? _jsx("div", {
            ref: googleButtonRef,
            className: "flex justify-center"
          }) : _jsx("button", {
            type: "button",
            onClick: () => setError('Google sign-in is not configured. Add VITE_GOOGLE_CLIENT_ID to the environment.'),
            className: "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50",
            children: "Continue with Google"
          }), _jsxs("button", {
            type: "button",
            onClick: handleFacebookLogin,
            className: "mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#1877F2] px-4 py-3 text-sm font-semibold text-white hover:bg-[#166fe5]",
            children: [_jsx("span", {
              className: "text-lg font-bold",
              children: "f"
            }), "Continue with Facebook"]
          })]
        }), _jsx("button", {
          type: "button",
          onClick: () => {
            setMode(mode === 'login' ? 'signup' : 'login');
            setError('');
          },
          className: "mt-6 w-full text-sm font-semibold text-blue-600 hover:text-blue-800",
          children: mode === 'login' ? 'New here? Create a student account' : 'Already have an account? Log in'
        }), _jsx("p", {
          className: "mt-6 text-center text-xs text-slate-400",
          children: "Administrator access is provisioned by your platform administrator."
        })]
      })]
    })
  });
};
