import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowUpRight, BriefcaseBusiness, FileText, Gauge, Inbox, LayoutList, Plus, Settings, UserRound, Zap } from "lucide-react";
import { adminConfigured, adminSession, requireAdmin } from "@/lib/admin/auth";
import { adminBlogViews, listAdminContent, publicContact } from "@/lib/admin/content";
import { database } from "@/lib/admin/db";
import { applicationStatuses, inquiryStatuses, type ContentKind, type ContentRecord, type Submission } from "@/lib/admin/models";
import { blogFields, contactFields, fixedPages, pageFields } from "@/lib/admin/editor";
import { blogs, findPage, pages } from "@/lib/content";
import { ObjectId, type Filter } from "mongodb";
import { archiveContent, login, logout, manageSubmission, saveAdminCredentials, saveContact, saveContent } from "../actions";
import { BlogTitleAndSlug, ImageField, SubmissionDetails } from "../EditorFields";
import ContentEditor from "../ContentEditor";
import { richMetadataFields, textForEditor } from "@/lib/admin/rich-text";

const navigation = [
  ["dashboard", "Dashboard", Gauge],
  ["blogs", "Blog Posts", LayoutList],
  ["blogs/new", "Add New Blog", Plus],
  ["pages", "All Pages / SEO", FileText],
  ["pages/new", "Add New Page", Plus],
  ["inquiries", "Form Inquiries", Inbox],
  ["career-applications", "Career Applications", BriefcaseBusiness],
  ["contact-settings", "Contact Settings", Settings],
  ["account-settings", "Account Settings", UserRound],
] as const;

const aliases: Record<string, string> = {
  "index.php": "", "dashboard.php": "dashboard", "login.php": "login",
  "blog-list.php": "blogs", "blog-create.php": "blogs/new", "blog-edit.php": "blogs",
  "blog-delete.php": "blogs", "pages-list.php": "pages", "pages-create.php": "pages/new",
  "pages-edit.php": "pages", "pages-delete.php": "pages", "inquiries.php": "inquiries",
  "career-applications.php": "career-applications", "contact-settings.php": "contact-settings",
  "inquiries-export.php": "inquiries/export",
};

type Query = Record<string, string | string[] | undefined>;
const param = (query: Query, key: string) => typeof query[key] === "string" ? query[key] : "";
const date = (value?: Date) => value ? new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" }).format(value) : "—";
const pageSize = 20;
const pageNumber = (query: Query) => Math.min(10000, Math.max(1, Number.parseInt(param(query, "page")) || 1));
const label = (entry: ContentRecord) => entry.fields.page_name || entry.fields.title || entry.fields.heading || entry.slug || "Home";

function Notice({ query }: { query: Query }) {
  const code = param(query, "error");
  const messages: Record<string, string> = {
    slug: "Enter a URL slug using letters, numbers, hyphens, or dots.", duplicate: "This URL is already in use or reserved.",
    protected: "This site page cannot be archived.", required: "Fill in all required fields.",
    url: "Enter a valid URL. Canonical URLs require HTTPS.", map: "Enter a Google Maps embed URL.",
    schema: "Use a valid schema.org type.", email: "Enter a valid email address.", status: "Choose a valid status.",
    stale: "This entry changed in another session. Review the latest version before saving.",
  };
  return <>{code && <p className="admin-notice admin-error" role="alert">{messages[code] || "The change could not be saved."}</p>}
    {param(query, "saved") && <p className="admin-notice" role="status">Changes saved.</p>}</>;
}

function Login({ query, configured }: { query: Query; configured: boolean }) {
  const error = param(query, "error");
  return <div className="admin-login"><div className="admin-panel">
    <div className="admin-login-icon"><Zap size={26} /></div>
    <h1>Exelcius Admin</h1>
    <p>Sign in to manage the website.</p>
    {!configured && error !== "unavailable" && <p className="admin-notice admin-error">Configure MongoDB and the initial admin credentials in the server environment to sign in.</p>}
    {error && <p className="admin-notice admin-error" role="alert">{error === "unavailable" ? "The admin database is unavailable." : "Sign-in failed. Check your credentials or try again later."}</p>}
    {param(query, "credentials") === "updated" && <p className="admin-notice" role="status">Login details updated. Sign in with your updated credentials.</p>}
    <form action={login} className="admin-stack">
      <label>Username<input name="username" autoComplete="username" required maxLength={254} /></label>
      <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={512} /></label>
      <button disabled={!configured} className="admin-primary">Sign in</button>
    </form>
    <Link href="/">Back to website</Link>
  </div></div>;
}

function AccountSettings({ username, query }: { username: string; query: Query }) {
  const error = param(query, "error");
  const messages: Record<string, string> = {
    username: "Enter a valid username of up to 254 characters.",
    "current-password": "Enter the correct current password.",
    "new-password": "Use 12 to 512 characters for your new password.",
    "password-match": "The new passwords do not match.",
    unchanged: "Enter a different username or password.",
    limited: "Too many attempts. Try again later.",
    stale: "Your login details changed in another session. Sign in again before making changes.",
    unavailable: "The login details could not be saved. Try again later.",
  };
  return <>
    <h1>Account Settings</h1>
    {Object.hasOwn(messages, error) && <p className="admin-notice admin-error" role="alert">{messages[error]}</p>}
    <form action={saveAdminCredentials} className="admin-panel admin-stack">
      <label>Login username<input name="username" defaultValue={username} autoComplete="username" required maxLength={254} /></label>
      <label>Current password<input name="currentPassword" type="password" autoComplete="current-password" required maxLength={512} /></label>
      <div className="admin-form-grid">
        <label>New password<input name="newPassword" type="password" autoComplete="new-password" minLength={12} maxLength={512} aria-describedby="new-password-hint" /></label>
        <label>Confirm new password<input name="confirmPassword" type="password" autoComplete="new-password" minLength={12} maxLength={512} /></label>
      </div>
      <p id="new-password-hint">Use at least 12 characters, or leave both password fields blank to keep your current password.</p>
      <p>Saving a change signs you out on all devices.</p>
      <div><button className="admin-primary">Save login details</button></div>
    </form>
  </>;
}

function Pagination({ query, total, base }: { query: Query; total: number; base: string }) {
  const page = pageNumber(query);
  const count = Math.max(1, Math.ceil(total / pageSize));
  const filtered = new URLSearchParams();
  for (const key of ["q", "status", "group", "form"]) if (param(query, key)) filtered.set(key, param(query, key));
  function href(number: number) {
    filtered.set("page", String(number));
    return base + "?" + filtered.toString();
  }
  return <div className="admin-pagination">
    <span>{total} records · Page {page} of {count}</span>
    {page > 1 && <Link href={href(page - 1)}>Previous</Link>}
    {page < count && <Link href={href(page + 1)}>Next</Link>}
  </div>;
}

async function Dashboard() {
  const db = await database();
  const [posts, sitePages, inquiries, applications, unread, pending, views] = await Promise.all([
    listAdminContent("blog"), listAdminContent("page"),
    db.collection<Submission>("inquiries").find().sort({ createdAt: -1 }).limit(5).toArray(),
    db.collection<Submission>("applications").find().sort({ createdAt: -1 }).limit(5).toArray(),
    db.collection("inquiries").countDocuments({ status: "unread" }),
    db.collection("applications").countDocuments({ status: "pending" }),
    adminBlogViews(),
  ]);
  const cards = [
    ["Published blogs", posts.filter(post => post.status === "published").length, "/admin/blogs"],
    ["Published pages", sitePages.filter(page => page.status === "published").length, "/admin/pages"],
    ["Blog views", posts.filter(post => post.status !== "archived").reduce((sum, post) => sum + (views.get(post.slug) || 0), 0), "/admin/blogs"],
    ["Unread inquiries", unread, "/admin/inquiries?status=unread"],
    ["Pending applications", pending, "/admin/career-applications?status=pending"],
  ] as const;
  const recentPosts = [...posts].sort((a, b) => (b.updatedAt?.toISOString() || b.fields.blog_date || "").localeCompare(a.updatedAt?.toISOString() || a.fields.blog_date || "")).slice(0, 5);
  return <>
    <h1>Dashboard</h1>
    <div className="admin-stats">{cards.map(([name, count, href]) => <Link className="admin-panel" key={name} href={href}><span>{name}</span><strong>{count}</strong></Link>)}</div>
    <div className="admin-dashboard-grid">
      <section className="admin-panel"><h2>Recent blog posts</h2>{recentPosts.map(post => <div className="admin-recent" key={post._id}><Link href={"/admin/blogs/edit/" + post.slug}>{label(post)}</Link><span className="admin-badge">{post.status}</span></div>)}</section>
      <section className="admin-panel"><h2>Recent inquiries</h2>{inquiries.length ? inquiries.map(inquiry => <div className="admin-recent" key={String(inquiry._id)}><Link href="/admin/inquiries">{inquiry.name}</Link><span>{date(inquiry.createdAt)}</span></div>) : <p>No inquiries yet.</p>}</section>
      <section className="admin-panel"><h2>Recent career applications</h2>{applications.length ? applications.map(application => <div className="admin-recent" key={String(application._id)}><Link href="/admin/career-applications">{application.name}</Link><span>{date(application.createdAt)}</span></div>) : <p>No applications yet.</p>}</section>
    </div>
  </>;
}

async function ContentList({ kind, query }: { kind: ContentKind; query: Query }) {
  const entries = await listAdminContent(kind);
  const views = kind === "blog" ? await adminBlogViews() : null;
  const route = kind === "page" ? "/admin/pages" : "/admin/blogs";
  const search = param(query, "q").toLowerCase();
  const status = param(query, "status");
  const group = param(query, "group");
  const groups = [...new Set(entries.map(entry => entry.fields.page_group).filter(Boolean))].sort();
  const filtered = entries.filter(entry => (!search || [label(entry), entry.slug, entry.fields.meta_title].some(text => text?.toLowerCase().includes(search))) &&
    (!status || entry.status === status) && (!group || entry.fields.page_group === group));
  filtered.sort((a, b) => kind === "page" ? label(a).localeCompare(label(b)) : (b.fields.blog_date || "").localeCompare(a.fields.blog_date || "") || label(a).localeCompare(label(b)));
  const offset = (pageNumber(query) - 1) * pageSize;
  return <>
    <div className="admin-heading"><h1>{kind === "page" ? "Pages & SEO" : "Blog Posts"}</h1><Link className="admin-primary" href={route + "/new"}><Plus size={16} /> {kind === "page" ? "Add New Page" : "Add New Blog"}</Link></div>
    <Notice key="content-list-notice" query={query} />
    <section className="admin-panel">
      <form className="admin-actions">
        <input aria-label="Search content" name="q" defaultValue={param(query, "q")} placeholder="Search by title or slug" />
        <select aria-label="Status" name="status" defaultValue={status}><option value="">All statuses</option>{["published", "draft", "archived"].map(item => <option key={item}>{item}</option>)}</select>
        {groups.length > 0 && <select aria-label="Page group" name="group" defaultValue={group}><option value="">All groups</option>{groups.map(item => <option key={item}>{item}</option>)}</select>}
        <button>Filter</button>
      </form>
      <div className="admin-table-wrap"><table>
        <thead><tr><th>Title</th><th>{kind === "page" ? "Group" : "Publication date"}</th>{views && <th>Views</th>}<th>Status</th><th>Actions</th></tr></thead>
        <tbody>{filtered.slice(offset, offset + pageSize).map(entry => <tr key={entry._id}>
          <td><strong>{label(entry)}</strong><small>/{entry.slug}</small></td>
          <td>{kind === "page" ? entry.fields.page_group : entry.fields.blog_date}</td>
          {views && <td>{(views.get(entry.slug) || 0).toLocaleString("en-IN")}</td>}
          <td><span className="admin-badge" data-status={entry.status}>{entry.status}</span></td>
          <td className="admin-inline"><Link href={route + "/edit/" + encodeURIComponent(entry.slug || "_home")}>Edit</Link>
            {entry.status === "published" && <Link href={(kind === "blog" && findPage(entry.slug) ? "/blog?slug=" : "/") + entry.slug} target="_blank">View <ArrowUpRight size={12} /></Link>}</td>
        </tr>)}</tbody>
      </table></div>
      {!filtered.length && <p>No matching records.</p>}
      <Pagination query={query} total={filtered.length} base={route} />
    </section>
  </>;
}

async function EditContent({ kind, slug, query }: { kind: ContentKind; slug?: string; query: Query }) {
  const entries = await listAdminContent(kind);
  const record = slug === undefined ? undefined : entries.find(item => item.slug === slug);
  if (slug !== undefined && !record) notFound();
  const route = kind === "page" ? "/admin/pages" : "/admin/blogs";
  const fixed = kind === "page" && record && fixedPages.has(record.slug);
  const fields = kind === "page" ? pageFields : blogFields;
  const categories = kind === "blog" ? await (await database()).collection<{ _id: string; name: string; status: string }>("blog_categories")
    .find({ status: "active" }).sort({ name: 1 }).toArray() : [];
  const imageKeys = ["banner_image", "product_image", "featured_image", "og_image"];
  const seoKeys = ["meta_title", "meta_description", "meta_keywords", "canonical_url", "og_title", "og_description", "og_image", "robots", "schema_type", "custom_head_tags"];
  const render = (key: string, name: string) => {
    const initial = record?.fields[key] ?? "";
    if (key === "content") return <ContentEditor key={key} label={name} initial={initial} />;
    if (richMetadataFields.has(key)) return <ContentEditor key={key} name={key} label={name}
      initial={textForEditor(initial, record?.fields[key + "_html"])}
      help="Search engines and social previews receive the plain text." />;
    if (key === "category_id" && categories.length) return <label key={key}>{name}<select name={key} defaultValue={initial}>
      <option value="">No category</option>
      {categories.map(category => <option key={category._id} value={category._id}>{category.name}</option>)}
      {initial && !categories.some(category => category._id === initial) && <option value={initial}>Legacy category {initial}</option>}
    </select></label>;
    if (imageKeys.includes(key)) return <ImageField key={key} name={key} label={name} initial={initial} />;
    if (key === "show_in_nav") {
      return <label key={key}>{name}<select name={key} defaultValue={initial || "false"}><option value="false">No</option><option value="true">Yes</option></select></label>;
    }
    if (["features", "custom_head_tags"].includes(key))
      return <label key={key}>{name}<textarea name={key} rows={3} defaultValue={initial} /></label>;
    return <label key={key}>{name}<input name={key}
      required={key === "title" || key === "page_name" || (key === "heading" && record?.slug !== "") || key === "blog_date"}
      type={key === "blog_date" ? "date" : key === "nav_order" ? "number" : "text"}
      defaultValue={key === "blog_date" ? initial.slice(0, 10) || new Date().toISOString().slice(0, 10) : initial} /></label>;
  };
  return <>
    <div className="admin-heading"><h1>{record ? "Edit" : "Add New"} {kind === "page" ? "Page" : "Blog"}</h1><Link href={route}>Back to list</Link></div>
    <Notice key="content-editor-notice" query={query} />
    <form className="admin-stack" action={saveContent}>
      <input name="kind" value={kind} type="hidden" />
      {record && <><input name="original" value={record.slug} type="hidden" /><input name="revision" value={record.updatedAt?.toISOString() || ""} type="hidden" /></>}
      <section className="admin-panel"><h2>Content</h2><div className="admin-form-grid">
        {kind === "blog" ? <BlogTitleAndSlug key={record?.slug ?? "new-blog"} initialTitle={record?.fields.title ?? ""} initialSlug={record?.slug} /> :
          <label>URL slug<input name="slug" defaultValue={record?.slug} readOnly={Boolean(record)} required={!record} pattern="[a-zA-Z0-9]+(?:[.\-][a-zA-Z0-9]+)*" /></label>}
        <label>Status<select name="status" defaultValue={record?.status || "draft"} disabled={Boolean(fixed)}>{["draft", "published", "archived"].map(status => <option key={status}>{status}</option>)}</select></label>
        {Object.entries(fields).filter(([key]) => key !== "title" && !seoKeys.includes(key)).map(([key, name]) => render(key, name))}
      </div></section>
      <section className="admin-panel"><h2>SEO and sharing</h2><div className="admin-form-grid">
        {Object.entries(fields).filter(([key]) => seoKeys.includes(key)).map(([key, name]) => render(key, name))}
      </div></section>
      <div className="admin-actions"><button className="admin-primary">Save {kind}</button><Link href={route}>Cancel</Link></div>
    </form>
    {record && record.status !== "archived" && !fixed && <details className="admin-panel admin-archive"><summary>Archive {kind}</summary><p>The entry will stop appearing publicly and can be republished from the admin.</p>
      <form action={archiveContent}><input type="hidden" name="kind" value={kind} /><input type="hidden" name="slug" value={record.slug} /><button className="admin-danger">Confirm archive</button></form>
    </details>}
  </>;
}

type InboxEntry = Submission & { _id: ObjectId | string };
async function InboxView({ career, query }: { career: boolean; query: Query }) {
  const path = career ? "/admin/career-applications" : "/admin/inquiries";
  const collection = (await database()).collection<InboxEntry>(career ? "applications" : "inquiries");
  const statuses = career ? applicationStatuses : inquiryStatuses;
  const status = param(query, "status");
  const form = param(query, "form");
  const q = param(query, "q").slice(0, 100);
  const search = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const filter: Filter<InboxEntry> = {
    ...(statuses.includes(status) && { status }),
    ...(!career && ["contact_page", "product_enquiry"].includes(form) && { formType: form }),
    ...(q && { $or: [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }] }),
  };
  const [total, entries] = await Promise.all([
    collection.countDocuments(filter),
    collection.find(filter).sort({ createdAt: -1 }).skip((pageNumber(query) - 1) * pageSize).limit(pageSize).toArray(),
  ]);
  const type = career ? "career" : "inquiry";
  return <>
    <div className="admin-heading"><h1>{career ? "Career Applications" : "Form Inquiries"}</h1>
      {!career && <Link href={path + "/export?" + new URLSearchParams({ status, form })}>Export CSV</Link>}
    </div>
    <Notice key="inbox-notice" query={query} />
    <section className="admin-panel">
      <form className="admin-actions">
        <input name="q" aria-label="Search name or email" defaultValue={q} placeholder="Search name or email" />
        <select name="status" aria-label="Status" defaultValue={status}><option value="">All statuses</option>{statuses.map(item => <option key={item}>{item}</option>)}</select>
        {!career && <select name="form" aria-label="Form type" defaultValue={form}><option value="">All forms</option><option value="contact_page">Contact page</option><option value="product_enquiry">Product enquiry</option></select>}
        <button>Filter</button>
      </form>
      <form className="admin-actions" action={manageSubmission}><input type="hidden" name="type" value={type} /><button name="action" value="review-all">{career ? "Mark pending as reviewed" : "Mark all as read"}</button></form>
      <div className="admin-table-wrap"><table>
        <thead><tr><th>Name</th><th>{career ? "Position" : "Form"}</th><th>Received</th><th>Status</th><th>Details</th></tr></thead>
        <tbody>{entries.map(entry => <tr key={String(entry._id)}>
          <td><strong>{entry.name}</strong><small>{entry.email}</small></td>
          <td>{career ? entry.position : entry.formType === "contact_page" ? "Contact page" : "Product enquiry"}</td><td>{date(entry.createdAt)}</td>
          <td><span className="admin-badge" data-status={entry.status}>{entry.status}</span></td>
          <td><SubmissionDetails><div key="submission-content" className="admin-entry">
            <p><strong>Email</strong> <a href={"mailto:" + entry.email}>{entry.email}</a></p>
            {Object.entries({ Phone: entry.phone, Company: entry.company, Category: entry.category, Product: entry.product, Address: entry.address, Page: entry.source, Message: entry.message }).map(([name, text]) => text && <p key={name}><strong>{name}</strong> {text}</p>)}
            {entry.resume && <p><Link href={"/admin/files/" + entry.resume}>Download résumé</Link></p>}
            <form action={manageSubmission} className="admin-stack">
              <input name="id" type="hidden" value={String(entry._id)} /><input name="type" type="hidden" value={type} />
              <label>Status<select name="status" defaultValue={entry.status}>{statuses.map(item => <option key={item}>{item}</option>)}</select></label>
              <ContentEditor name="notes" label="Notes" initial={textForEditor(entry.notes, entry.notesHtml)} privateImages />
              <button className="admin-primary" name="action" value="update">Save</button>
              <details><summary>Delete this record</summary><button className="admin-danger" name="action" value="delete">Confirm deletion</button></details>
            </form>
          </div></SubmissionDetails></td>
        </tr>)}</tbody>
      </table></div>
      {!entries.length && <p>No matching records.</p>}
      <Pagination query={query} total={total} base={path} />
    </section>
  </>;
}

async function ContactSettings({ query }: { query: Query }) {
  const settings = await publicContact();
  return <><h1>Contact Settings</h1><Notice key="contact-settings-notice" query={query} />
    <form action={saveContact} className="admin-panel admin-stack"><div className="admin-form-grid">
      {Object.entries(contactFields).map(([name, label]) => {
        if (name === "contact_banner") return <ImageField key={name} label={label} name={name} initial={settings.contact_banner} />;
        if (name === "contact_intro") return <ContentEditor key={name} name={name} label={label}
          initial={textForEditor(settings.contact_intro, settings.contact_intro_html)} />;
        return <label key={name}>{label}<input name={name} defaultValue={settings[name as keyof typeof settings]} type={name.startsWith("email_") ? "email" : "text"} /></label>;
      })}
    </div><div><button className="admin-primary">Save contact settings</button></div></form>
  </>;
}

export default async function AdminPage({ params, searchParams }: {
  params: Promise<{ section: string[] }>; searchParams: Promise<Query>;
}) {
  const [{ section }, query] = await Promise.all([params, searchParams]);
  const path = section.join("/");
  if (path in aliases) {
    const id = param(query, "id");
    const entry = path === "blog-edit.php" ? blogs.find(item => item.id === id) : path === "pages-edit.php" ? pages.find(item => String("dbId" in item ? item.dbId : "") === id) : undefined;
    redirect(entry ? "/admin/" + aliases[path] + "/edit/" + (entry.slug.toLowerCase() || "_home") : "/admin/" + aliases[path]);
  }
  if (path === "logout.php") {
    await requireAdmin();
    return <div className="admin-login"><form action={logout} className="admin-panel"><button className="admin-primary">Sign out</button></form></div>;
  }
  if (path === "login") {
    try {
      if (!await adminSession()) return <Login query={query} configured={await adminConfigured()} />;
    } catch {
      return <Login query={{ error: "unavailable" }} configured={false} />;
    }
    redirect("/admin/dashboard");
  }
  const session = await requireAdmin();
  let view;
  if (path === "dashboard") view = <Dashboard key={path} />;
  else if (path === "account-settings") view = <AccountSettings key={path} username={session.username} query={query} />;
  else if (path === "contact-settings") view = <ContactSettings key={path} query={query} />;
  else if (path === "inquiries" || path === "career-applications") view = <InboxView key={path} career={path === "career-applications"} query={query} />;
  else if (section[0] === "pages" || section[0] === "blogs") {
    const kind = section[0] === "pages" ? "page" : "blog";
    if (section.length === 1) view = <ContentList key={path} kind={kind} query={query} />;
    else if (section.length === 2 && section[1] === "new") view = <EditContent key={path} kind={kind} query={query} />;
    else if (section.length === 3 && section[1] === "edit") view = <EditContent key={path} kind={kind} slug={section[2] === "_home" ? "" : section[2]} query={query} />;
    else notFound();
  } else notFound();
  return <>
    <div className="admin-top"><Link href="/admin/dashboard"><Zap size={20} /> Exelcius Admin</Link><div><Link href="/">View website</Link><span>{session.username}</span><form action={logout}><button>Sign out</button></form></div></div>
    <div className="admin-shell">
      <nav aria-label="Admin navigation" className="admin-sidebar">
        {navigation.map(([url, text, Icon]) => <Link key={url} href={"/admin/" + url} aria-current={path === url ? "page" : undefined}><Icon size={17} />{text}</Link>)}
      </nav>
      <main id="main-content" className="admin-main">{view}</main>
    </div>
  </>;
}
