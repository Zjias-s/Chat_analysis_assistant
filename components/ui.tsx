import * as React from 'react';
import { clsx } from 'clsx';

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx('rounded-xl border border-slate-800 bg-slate-900 text-slate-200 shadow-2xl shadow-black/20', className)} {...props} />;
}

export function Button({ className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={clsx('inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50', className)} {...props} />;
}

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={clsx('inline-flex items-center rounded-full px-2 py-1 text-xs font-medium', className)} {...props} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={clsx('w-full resize-none rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20', props.className)} />;
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx('w-full rounded-full border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-slate-200 outline-none transition placeholder:text-slate-500 focus:border-indigo-500', props.className)} />;
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={clsx('animate-shimmer rounded-xl bg-[linear-gradient(90deg,#0f172a_25%,#1e293b_37%,#0f172a_63%)] bg-[length:400%_100%]', className)} />;
}

export function Toast({ message }: { message: string }) {
  if (!message) return null;
  return <div className="fixed left-1/2 top-4 z-[80] -translate-x-1/2 animate-toast-in rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-100 shadow-2xl">{message}</div>;
}
