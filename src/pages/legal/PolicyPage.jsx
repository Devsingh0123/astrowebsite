import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import Markdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import { getPolicies, getPolicyCategories } from "@/redux/slice/policySlice";

const elements = ["p", "div", "span", "br", "hr", "strong", "b", "em", "i", "u",
  "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "a", "blockquote",
  "table", "thead", "tbody", "tr", "th", "td", "sub", "sup"];

export default function PolicyPage({ slug }) {
  const { policySlug } = useParams();
  const dispatch = useDispatch();
  const { categories, policies } = useSelector((state) => state.policy);

  useEffect(() => {
    dispatch(getPolicyCategories());
    dispatch(getPolicies());
  }, [dispatch]);

  if (categories.status === "failed" || policies.status === "failed") {
    return <div className="py-16 text-center" role="alert">
      <p>Unable to load this policy.</p>
      <button className="mt-3 underline" onClick={() => {
        if (categories.status === "failed") dispatch(getPolicyCategories());
        if (policies.status === "failed") dispatch(getPolicies());
      }}>Try again</button>
    </div>;
  }
  if (categories.status !== "succeeded" || policies.status !== "succeeded") {
    return <p className="py-16 text-center" role="status">Loading policy…</p>;
  }
  const category = categories.items.find((row) => row.slug === (slug ?? policySlug));
  if (!category) return <p className="py-16 text-center">Policy category not found.</p>;
  const matches = policies.items.filter((row) => String(row.policy_category_id) === String(category.id));

  return <div className="mx-auto max-w-4xl px-5 py-12 text-gray-800">
    <h1 className="mb-3 text-center text-3xl font-semibold">{category.name}</h1>
    {matches.length === 0 && <p>No policies are available in this category yet.</p>}
    {matches.map((policy) => (
      <article key={policy.id} className="mb-10 space-y-4">
        {policy.name?.trim() && policy.name.trim().toLowerCase() !== category.name.trim().toLowerCase() && (
          <h2 className="text-center text-2xl font-semibold">{policy.name}</h2>
        )}
        {policy.date && <p className="mb-8 text-center text-sm text-gray-600">Last updated <time dateTime={policy.date}>{policy.date.slice(0, 10)}</time></p>}
        {policy.image_url && <img src={policy.image_url} alt="" className="max-w-full rounded-lg" />}
        <div className="leading-relaxed [&_p]:my-3 [&_ol]:list-decimal [&_ul]:list-disc [&_li]:ml-6 [&_a]:underline [&_h2]:font-semibold [&_h3]:font-semibold">
          <Markdown rehypePlugins={[rehypeRaw]} allowedElements={elements}>{policy.description || ""}</Markdown>
        </div>
      </article>
    ))}
  </div>;
}
