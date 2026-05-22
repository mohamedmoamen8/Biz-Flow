import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/providers/LanguageProvider";
import {
  createFinancialRecord,
  createResourceRow,
  createTask,
  deleteFinancialRecord,
  deleteResourceRow,
  deleteTask,
  fetchFinancialRecords,
  fetchProject,
  fetchResourceRows,
  fetchTasks,
  updateTask,
  type FinancialRecord,
  type Project,
  type ResourceRow,
  type TaskRow,
} from "@/lib/api";

export function ProjectDetail() {
  const { i18n } = useT();
  const ar = i18n.language.startsWith("ar");
  const { id } = useParams<{ id: string }>();
  const projectId = Number(id);
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [financial, setFinancial] = useState<FinancialRecord[]>([]);
  const [resources, setResources] = useState<ResourceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState("");
  const [saving, setSaving] = useState(false);

  const [finType, setFinType] = useState("expense");
  const [finAmount, setFinAmount] = useState("");
  const [finDate, setFinDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [finDesc, setFinDesc] = useState("");
  const [finSaving, setFinSaving] = useState(false);

  const [resTitle, setResTitle] = useState("");
  const [resUrl, setResUrl] = useState("");
  const [resNotes, setResNotes] = useState("");
  const [resSaving, setResSaving] = useState(false);

  const load = useCallback(async () => {
    if (!Number.isFinite(projectId)) {
      setError(ar ? "???? ????? ??? ????" : "Invalid project");
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const [p, t, f, r] = await Promise.all([
        fetchProject(projectId),
        fetchTasks(projectId),
        fetchFinancialRecords(projectId),
        fetchResourceRows(projectId),
      ]);
      setProject(p);
      setTasks(t);
      setFinancial(f);
      setResources(r);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, [projectId, ar]);

  useEffect(() => {
    void load();
  }, [load]);

  async function addTask() {
    const title = newTitle.trim();
    if (!title || saving) return;
    setSaving(true);
    try {
      const row = await createTask({ projectId, title });
      setTasks((prev) => [row, ...prev]);
      setNewTitle("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleDone(task: TaskRow) {
    try {
      const updated = await updateTask(task.id, { done: !task.done });
      setTasks((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function removeTask(taskId: number) {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((x) => x.id !== taskId));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addFinancial() {
    const amt = Number(finAmount);
    if (!Number.isFinite(amt) || finSaving) return;
    setFinSaving(true);
    try {
      const row = await createFinancialRecord({ projectId, type: finType, amount: amt, date: finDate, description: finDesc.trim() || undefined });
      setFinancial((prev) => [row, ...prev]);
      setFinAmount("");
      setFinDesc("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setFinSaving(false);
    }
  }

  async function removeFinancial(fid: number) {
    try {
      await deleteFinancialRecord(fid);
      setFinancial((prev) => prev.filter((x) => x.id !== fid));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function addResource() {
    const title = resTitle.trim();
    if (!title || resSaving) return;
    setResSaving(true);
    try {
      const row = await createResourceRow({ projectId, title, url: resUrl.trim() || undefined, notes: resNotes.trim() || undefined });
      setResources((prev) => [row, ...prev]);
      setResTitle("");
      setResUrl("");
      setResNotes("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setResSaving(false);
    }
  }

  async function removeResource(rid: number) {
    try {
      await deleteResourceRow(rid);
      setResources((prev) => prev.filter((x) => x.id !== rid));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center gap-2 py-24 text-zinc-400"><Loader2 className="h-5 w-5 animate-spin" />{ar ? "???? ????? ???????..." : "Loading project..."}</div>;
  }

  if (error && !project) {
    return <div className="mx-auto max-w-lg space-y-4 text-center"><p className="text-red-400">{error}</p><Button asChild variant="secondary"><Link to="/dashboard">{ar ? "?????? ????? ??????" : "Back to dashboard"}</Link></Button></div>;
  }

  if (!project) return null;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <Button variant="ghost" size="sm" asChild className="mb-4 text-zinc-400"><Link to="/dashboard" className="inline-flex items-center gap-2"><ArrowLeft className="h-4 w-4" /> {ar ? "???? ??????" : "Dashboard"}</Link></Button>
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <p className="text-sm font-medium uppercase tracking-widest text-blue-300/80">{ar ? "???????" : "Project"}</p>
          <h1 className="mt-2 text-3xl font-semibold text-white">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-zinc-400"><span>{project.category || "?"}</span><span>?</span><span>{project.location || "?"}</span><Badge variant="outline">{project.status}</Badge></div>
        </motion.div>
      </div>

      {error && <p className="rounded-lg border border-red-500/30 bg-red-950/40 px-3 py-2 text-sm text-red-200">{error}</p>}

      <Tabs defaultValue="tasks" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="tasks">{ar ? "??????" : "Tasks"}</TabsTrigger>
          <TabsTrigger value="money">{ar ? "????????" : "Money"}</TabsTrigger>
          <TabsTrigger value="resources">{ar ? "???????" : "Resources"}</TabsTrigger>
        </TabsList>

        <TabsContent value="tasks" className="mt-6">
          <Card>
            <CardHeader><CardTitle>{ar ? "??????" : "Tasks"}</CardTitle><CardDescription>{ar ? "????? ???? ???????" : "Checklist for this venture"}</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); void addTask(); }}>
                <Input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={ar ? "??? ????..." : "Add a task..."} disabled={saving} />
                <Button type="submit" disabled={saving || !newTitle.trim()}>{ar ? "?????" : "Add"}</Button>
              </form>
              <Separator />
              <ul className="space-y-2">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center gap-3 rounded-lg border border-white/10 bg-zinc-950/50 px-3 py-2">
                    <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-zinc-900" checked={!!task.done} onChange={() => void toggleDone(task)} aria-label={ar ? "?????" : "Done"} />
                    <span className={`flex-1 text-sm ${task.done ? "text-zinc-500 line-through" : "text-zinc-200"}`}>{task.title}</span>
                    <Button type="button" variant="ghost" size="icon" className="text-zinc-500 hover:text-red-400" onClick={() => void removeTask(task.id)} aria-label={ar ? "??? ??????" : "Delete task"}><Trash2 className="h-4 w-4" /></Button>
                  </li>
                ))}
              </ul>
              {tasks.length === 0 && <p className="text-sm text-zinc-500">{ar ? "?? ???? ???? ???" : "No tasks yet."}</p>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="money" className="mt-6">
          <Card>
            <CardHeader><CardTitle>{ar ? "??????? ???????" : "Financial records"}</CardTitle><CardDescription>{ar ? "????? ?????????? ???? ???????" : "Income and expenses for this project"}</CardDescription></CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-3 sm:grid-cols-2">
                <div><Label>{ar ? "?????" : "Type"}</Label><select className="mt-2 flex h-10 w-full rounded-lg border border-white/10 bg-zinc-950/60 px-3 text-sm" value={finType} onChange={(e) => setFinType(e.target.value)}><option value="income">{ar ? "???" : "income"}</option><option value="expense">{ar ? "?????" : "expense"}</option></select></div>
                <div><Label htmlFor="amt">{ar ? "??????" : "Amount"}</Label><Input id="amt" inputMode="decimal" value={finAmount} onChange={(e) => setFinAmount(e.target.value)} className="mt-2" /></div>
                <div><Label htmlFor="d">{ar ? "???????" : "Date"}</Label><Input id="d" type="date" value={finDate} onChange={(e) => setFinDate(e.target.value)} className="mt-2" /></div>
                <div className="sm:col-span-2"><Label htmlFor="fd">{ar ? "????? (???????)" : "Description (optional)"}</Label><Input id="fd" value={finDesc} onChange={(e) => setFinDesc(e.target.value)} className="mt-2" /></div>
              </div>
              <Button type="button" onClick={() => void addFinancial()} disabled={finSaving || !finAmount}>{finSaving ? (ar ? "???? ???????..." : "Adding...") : (ar ? "????? ???" : "Add record")}</Button>
              <Separator />
              <ul className="space-y-2">
                {financial.map((row) => (
                  <li key={row.id} className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-zinc-950/50 px-3 py-2 text-sm">
                    <div><span className="font-medium text-white">{row.type}</span> <span className="text-zinc-300">{row.amount}</span><span className="text-zinc-500"> ? {row.date}</span>{row.description ? <p className="text-xs text-zinc-500">{row.description}</p> : null}</div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => void removeFinancial(row.id)} aria-label={ar ? "???" : "Delete"}><Trash2 className="h-4 w-4" /></Button>
                  </li>
                ))}
              </ul>
              {financial.length === 0 && <p className="text-sm text-zinc-500">{ar ? "?? ???? ????? ???" : "No records yet."}</p>}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="resources" className="mt-6">
          <Card>
            <CardHeader><CardTitle>{ar ? "???????" : "Resources"}</CardTitle><CardDescription>{ar ? "????? ????????" : "Links and notes"}</CardDescription></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div><Label htmlFor="rt">{ar ? "???????" : "Title"}</Label><Input id="rt" value={resTitle} onChange={(e) => setResTitle(e.target.value)} className="mt-2" /></div>
                <div><Label htmlFor="ru">{ar ? "?????? (???????)" : "URL (optional)"}</Label><Input id="ru" value={resUrl} onChange={(e) => setResUrl(e.target.value)} className="mt-2" /></div>
                <div><Label htmlFor="rn">{ar ? "??????? (???????)" : "Notes (optional)"}</Label><Input id="rn" value={resNotes} onChange={(e) => setResNotes(e.target.value)} className="mt-2" /></div>
              </div>
              <Button type="button" onClick={() => void addResource()} disabled={resSaving || !resTitle.trim()}>{resSaving ? (ar ? "???? ???????..." : "Adding...") : (ar ? "????? ????" : "Add resource")}</Button>
              <Separator />
              <ul className="space-y-3">
                {resources.map((row) => (
                  <li key={row.id} className="flex items-start justify-between gap-2 rounded-lg border border-white/10 bg-zinc-950/50 px-3 py-2">
                    <div>
                      <p className="font-medium text-white">{row.title}</p>
                      {row.url ? <a href={row.url} className="text-xs text-blue-400 hover:underline" target="_blank" rel="noreferrer">{row.url}</a> : null}
                      {row.notes ? <p className="mt-1 text-xs text-zinc-500">{row.notes}</p> : null}
                    </div>
                    <Button type="button" variant="ghost" size="icon" onClick={() => void removeResource(row.id)}><Trash2 className="h-4 w-4" /></Button>
                  </li>
                ))}
              </ul>
              {resources.length === 0 && <p className="text-sm text-zinc-500">{ar ? "?? ???? ????? ???" : "No resources yet."}</p>}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
