import { useEffect, useState, useContext } from "react";
import api from "../utils/api";
import Card from "../components/Card";
import { motion } from "framer-motion";
import { onUpdate } from "../utils/events";
import { AuthContext } from "../context/AuthProvider";

import ManagerDashboard from "./manager/ManagerDashboard";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

export default function Dashboard() {
  const { user } = useContext(AuthContext);

  // ✅ ALL HOOKS MUST BE FIRST
  const [stats, setStats] = useState({});
  const [epcData, setEpcData] = useState([]);
  const [offers, setOffers] = useState([]);
  const [affiliates, setAffiliates] = useState([]);
  const [topOffers, setTopOffers] = useState([]);

  const [earnings, setEarnings] = useState({
    pending: 0,
    approved: 0,
    withdrawable: 0,
  });

  const [loading, setLoading] = useState(true);

  // ================= LOAD =================
  const loadAll = async () => {
    try {
      setLoading(true);

      const role = user?.role;

      const statsEndpoint =
        role === "manager" ? "/stats/manager" : "/stats";

      const requests = [api.get(statsEndpoint), api.get("/offers")];

      if (role !== "manager") {
        requests.splice(1, 0, api.get("/stats/epc"));
      }

      if (role === "affiliate") {
        requests.push(api.get("/earnings/dashboard"));
      }

      if (role === "admin") {
        requests.push(api.get("/stats/top-affiliates"));
        requests.push(api.get("/stats/top-offers"));
      }

      const res = await Promise.all(requests);

      let index = 0;

      const statsRes = res[index++]?.data?.data || {};
      setStats(statsRes);

      if (role !== "manager") {
        const epcRes = res[index++]?.data?.data;
        setEpcData(Array.isArray(epcRes) ? epcRes : []);
      } else {
        setEpcData([]);
      }

      const offerRes = res[index++]?.data?.data || [];
      setOffers(Array.isArray(offerRes) ? offerRes : []);

      if (role === "affiliate") {
        const earnRes = res[index++]?.data?.data;
        setEarnings({
          pending: earnRes?.pending || 0,
          approved: earnRes?.approved || 0,
          withdrawable: earnRes?.withdrawable || 0,
        });
      }

      if (role === "admin") {
        const affRes = res[index++]?.data?.data;
        const topRes = res[index++]?.data?.data;

        setAffiliates(Array.isArray(affRes) ? affRes : []);
        setTopOffers(Array.isArray(topRes) ? topRes : []);
      }

    } catch (err) {
      console.error("Dashboard error:", err);
      setEpcData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadAll();
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const off = onUpdate(() => loadAll());
    return off;
  }, [user]);

  // ================= ✅ NOW SAFE TO SWITCH =================
  if (user?.role === "manager") {
    return <ManagerDashboard />;
  }

  // ================= SAFE =================
  const safeStats = {
    clicks: Number(stats?.clicks || 0),
    leads: Number(stats?.leads ?? stats?.totalLeads ?? 0),
    approved: Number(stats?.approved ?? stats?.approvedLeads ?? 0),
    pending: Number(stats?.pending ?? stats?.pendingLeads ?? 0),
    revenue: Number(stats?.revenue ?? stats?.approvedAmount ?? 0),
  };

  const chartData = epcData.map((item) => ({
    name: item?.name || "Offer",
    epc: Number(item?.epc || 0),
  }));

  const topOfferChart = topOffers.map((item) => ({
    name: item?.name || "Offer",
    revenue: Number(item?.revenue || 0),
  }));

  if (loading) {
    return (
      <div className="p-6">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <motion.div className="p-6 bg-gray-100 min-h-screen">
      <h2 className="text-2xl font-bold mb-4">
        {user?.role === "admin" && "👑 Admin Dashboard"}
        {user?.role === "affiliate" && "📊 Dashboard"}
      </h2>

      {/* STATS */}
      <div className="grid md:grid-cols-5 gap-6 mb-6">
        <Card title="Clicks" value={safeStats.clicks} />
        <Card title="Leads" value={safeStats.leads} />
        <Card title="Pending" value={safeStats.pending} />
        <Card title="Approved" value={safeStats.approved} />
        <Card title="Revenue" value={`$${safeStats.revenue}`} />
      </div>

      {/* EPC */}
      {chartData.length > 0 && (
        <div className="bg-white p-4 rounded shadow mb-6">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line dataKey="epc" stroke="#22c55e" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* ADMIN */}
      {user?.role === "admin" && topOfferChart.length > 0 && (
        <div className="bg-white p-4 rounded shadow">
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={topOfferChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#f59e0b" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}