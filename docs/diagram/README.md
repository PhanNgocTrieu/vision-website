# Diagrams — how to read this folder

Pictures of Vision Church. Each file is a **diagram plus a long explanation**. Open the `.md` in GitHub, Cursor, or any Mermaid preview.

If a shape is confusing, read the numbered notes under it. Then open the **source file** named in the note.

```mermaid
flowchart LR
  You[You] --> Arch[architecture.md]
  Arch --> Comp[components.md]
  Comp --> Seq[sequence.md]
  Seq --> Fn[function.md]
  Fn --> Class[class.md]
```

| File | Question it answers |
|---|---|
| [architecture.md](./architecture.md) | What is the whole system? |
| [containers.md](./containers.md) | What pieces deploy? |
| [components.md](./components.md) | What are the folders inside Next.js? |
| [sequence.md](./sequence.md) | What happens step-by-step (login, create person, upload, finance)? |
| [class.md](./class.md) | What are the main types / tables / “classes”? |
| [function.md](./function.md) | Which functions call which? |
| [data-model.md](./data-model.md) | How do tables relate? (`people` in the center) |
| [rbac.md](./rbac.md) | How do permissions actually work? |
| [request-lifecycle.md](./request-lifecycle.md) | One HTTP request from browser to SQL |
| [deployment.md](./deployment.md) | Laptop → Vercel → Neon |
| **[../deploy.md](../deploy.md)** | **Full real-world deploy guide** (env, Clerk, domain, rollback) |

Agent-oriented copies also live in [`.agents/architecture.md`](../../.agents/architecture.md). This folder is written for **beginners**.

---

## How to view Mermaid

- **Cursor:** preview the markdown file.
- **GitHub:** renders ` ```mermaid ` fences.
- **VS Code:** Markdown Preview Mermaid Support extension.

If you only see code, the preview is not running Mermaid — the diagram is still valid.

---

## Legend used everywhere

| Shape | Meaning |
|---|---|
| Cylinder | Database or blob store |
| Rectangle | Our code |
| Actor / stick figure | Human |
| Dashed arrow | Planned / later (Expo, Upstash) |
| Red note | Security boundary |
