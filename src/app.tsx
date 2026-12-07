import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import RequireAuth from "@/components/RequireAuth";
import { AppProvider } from "@/context/AppContext.tsx";

// 工作空间 A
import RegisterPage from "@/pages/RegisterPage/RegisterPage";
import LoginPage from "@/pages/LoginPage/LoginPage";
import DashboardPage from "@/pages/DashboardPage/DashboardPage";
import ProjectsPage from "@/pages/ProjectsPage";
import ProfilesPage from "@/pages/ProfilesPage/ProfilesPage";
import NewProfilePage from "@/pages/NewProfilePage/NewProfilePage";
import NewProjectPage from "@/pages/model/NewProjectPage";
import ModelOverviewPage from "@/pages/model/ModelOverviewPage";
import ReferenceUploadPage from "@/pages/model/ReferenceUploadPage";
import GeneratingPage from "@/pages/model/GeneratingPage";
import ModelPreviewPage from "@/pages/model/ModelPreviewPage";
import ModelEditPage from "@/pages/model/ModelEditPage";
import ImportModelPage from "@/pages/model/ImportModelPage";
import FitAdaptPage from "@/pages/fit/FitAdaptPage";
import FitComparePage from "@/pages/fit/FitComparePage";
import SettingsPage from "@/pages/SettingsPage/SettingsPage";
import AccountSwitchPage from "@/pages/AccountSwitchPage/AccountSwitchPage";
import HelpPage from "@/pages/HelpPage/HelpPage";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";

// 工作空间 B
import PlanOverviewPage from "@/pages/plan/PlanOverviewPage";
import CandidatesPage from "@/pages/plan/CandidatesPage";
import PartitionPage from "@/pages/plan/PartitionPage";
import TasksPage from "@/pages/plan/TasksPage";
import BasePage from "@/pages/plan/BasePage";
import ConnectPage from "@/pages/plan/ConnectPage";
import ToolingPage from "@/pages/plan/ToolingPage";
import AnalysisPage from "@/pages/plan/AnalysisPage";
import ExperimentPage from "@/pages/plan/ExperimentPage";
import SliceParamsPage from "@/pages/slice/SliceParamsPage";
import SliceOverviewPage from "@/pages/slice/SliceOverviewPage";
import SliceComputePage from "@/pages/slice/SliceComputePage";
import SlicePreviewPage from "@/pages/slice/SlicePreviewPage";
import PrecheckPage from "@/pages/slice/PrecheckPage";
import ExportPage from "@/pages/slice/ExportPage";

// 工作空间 C
import DevicesPage from "@/pages/DevicesPage";
import MonitorPage from "@/pages/MonitorPage";
import CartPage from "@/pages/CartPage/CartPage";
import OrderSubmittedPage from "@/pages/OrderSubmittedPage/OrderSubmittedPage";
import OrderProgressPage from "@/pages/OrderProgressPage/OrderProgressPage";
import OrdersPage from "@/pages/OrdersPage";
import AssemblyPage from "@/pages/AssemblyPage";
import RepairPage from "@/pages/RepairPage";
import ArchivePage from "@/pages/ArchivePage";
import MakeOverviewPage from "@/pages/make/MakeOverviewPage";

// 工作空间 D
import CommunityPage from "@/pages/CommunityPage";
import CommunitySearchPage from "@/pages/CommunitySearchPage";
import CommunityDetailPage from "@/pages/CommunityDetailPage";
import AuthorPage from "@/pages/AuthorPage";
import FavoritesPage from "@/pages/FavoritesPage";
import PublishPage from "@/pages/PublishPage";
import LicensePage from "@/pages/LicensePage";

export default function App() {
  return (
    <AppProvider>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route element={<RequireAuth />}>
            {/* A 工作台 */}
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="profiles" element={<ProfilesPage />} />
            <Route path="profiles/new" element={<NewProfilePage />} />
            <Route path="model" element={<ModelOverviewPage />} />
            <Route path="model/new" element={<NewProjectPage />} />
            <Route path="model/upload" element={<ReferenceUploadPage />} />
            <Route path="model/import" element={<ImportModelPage />} />
            <Route path="model/generating" element={<GeneratingPage />} />
            <Route path="model/preview" element={<ModelPreviewPage />} />
            <Route path="model/edit" element={<ModelEditPage />} />
            <Route path="fit/adapt" element={<FitAdaptPage />} />
            <Route path="fit/compare" element={<FitComparePage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="account" element={<AccountSwitchPage />} />
            <Route path="help" element={<HelpPage />} />

            {/* B 制造方案 */}
            <Route path="plan" element={<PlanOverviewPage />} />
            <Route path="plan/candidates" element={<CandidatesPage />} />
            <Route path="plan/partition" element={<PartitionPage />} />
            <Route path="plan/tasks" element={<TasksPage />} />
            <Route path="plan/base" element={<BasePage />} />
            <Route path="plan/connect" element={<ConnectPage />} />
            <Route path="plan/tooling" element={<ToolingPage />} />
            <Route path="plan/analysis" element={<AnalysisPage />} />
            <Route path="plan/experiment" element={<ExperimentPage />} />

            {/* B 切片 */}
            <Route path="slice" element={<SliceOverviewPage />} />
            <Route path="slice/params" element={<SliceParamsPage />} />
            <Route path="slice/compute" element={<SliceComputePage />} />
            <Route path="slice/preview" element={<SlicePreviewPage />} />
            <Route path="slice/precheck" element={<PrecheckPage />} />
            <Route path="slice/export" element={<ExportPage />} />

            {/* C 制造管理 */}
            <Route path="make" element={<MakeOverviewPage />} />
            <Route path="devices" element={<DevicesPage />} />
            <Route path="monitor" element={<MonitorPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="orders/submitted" element={<OrderSubmittedPage />} />
            <Route path="orders/progress" element={<OrderProgressPage />} />
            <Route path="assemble" element={<AssemblyPage />} />
            <Route path="assemble/repair" element={<RepairPage />} />
            <Route path="archive" element={<ArchivePage />} />

            {/* D 社区 */}
            <Route path="community" element={<CommunityPage />} />
            <Route path="community/search" element={<CommunitySearchPage />} />
            <Route path="community/author" element={<AuthorPage />} />
            <Route path="community/license" element={<LicensePage />} />
            <Route path="community/:id" element={<CommunityDetailPage />} />
            <Route path="favorites" element={<FavoritesPage />} />
            <Route path="publish" element={<PublishPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </AppProvider>
  );
}
