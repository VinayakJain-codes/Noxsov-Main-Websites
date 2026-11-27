import { STORE_CATALOG } from "@/lib/store/catalog";

export const serviceGroups = [
  { name: "Web experiences", items: [
    { id: "business-websites", name: "Business websites", shortDescription: "Present a business, explain its services and help visitors get in touch." },
    { id: "online-stores-portals", name: "Online stores & portals", shortDescription: "Offer searchable products, customer accounts and online ordering." },
    { id: "web-applications", name: "Web applications", shortDescription: "Give customers interactive platforms, dashboards and booking tools." },
  ] },
  { name: "Custom software", items: [
    { id: "business-systems", name: "Business systems", shortDescription: "Bring leads, stock, records and daily workflows into one system." },
    { id: "workflow-automation", name: "Workflow automation", shortDescription: "Reduce repeat entry and handoffs with approvals and reminders." },
    { id: "dashboards-reporting", name: "Dashboards & reporting", shortDescription: "Organise business data so teams can track activity and plan their next steps." },
  ] },
  { name: "Integrations & care", items: [
    { id: "apis-integrations", name: "APIs & integrations", shortDescription: "Connect payment, messaging and third-party services to existing tools." },
    { id: "deployment-setup", name: "Deployment & setup", shortDescription: "Plan domains, hosting, deployment and access for a project." },
    { id: "maintenance-updates", name: "Maintenance & updates", shortDescription: "Arrange ongoing fixes, improvements and support under an agreed plan." },
  ] },
];

export const referralCatalogue = [...STORE_CATALOG, ...serviceGroups.flatMap(group => group.items)];
