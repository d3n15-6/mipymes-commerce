import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import Register from "@/pages/Register";
import Login from "@/pages/Login";
import Catalog from "@/pages/Catalog";
import ProductDetail from "@/pages/ProductDetail";
import SellerDirectory from "@/pages/SellerDirectory";
import SellerStore from "@/pages/SellerStore";
import SellerDashboard from "@/pages/SellerDashboard";
import SellerOperations from "@/pages/SellerOperations";
import CreateProduct from "@/pages/CreateProduct";
import Cart from "@/pages/Cart";
import Reviews from "@/pages/Reviews";
import Wishlist from "@/pages/Wishlist";
import PaymentSettings from "@/pages/PaymentSettings";
import Checkout from "@/pages/Checkout";
import OrderHistory from "@/pages/OrderHistory";
import OrderDetail from "@/pages/OrderDetail";
import AdminPaymentHistory from "@/pages/AdminPaymentHistory";
import AdminDashboard from "@/pages/AdminDashboard";
import Notifications from "@/pages/Notifications";
import DriverPortal from "@/pages/DriverPortal";
import Privacy from "@/pages/Privacy";
import Profile from "@/pages/Profile";
import { About, Contact, Faq, SellerGuide, SellerSupport, Terms } from "@/pages/InfoPages";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import AnalyticsTracker from "./components/AnalyticsTracker";
import PostLoginRedirect from "./components/PostLoginRedirect";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";

function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/catalog" component={Catalog} />
      <Route path="/product/:id" component={ProductDetail} />
      <Route path="/sellers" component={SellerDirectory} />
      <Route path="/seller/:id" component={SellerStore} />
      <Route path="/seller-dashboard/products/new" component={CreateProduct} />
      <Route path="/seller-dashboard" component={SellerDashboard} />
      <Route path="/seller-operations" component={SellerOperations} />
      <Route path="/cart" component={Cart} />
      <Route path="/reviews" component={Reviews} />
      <Route path="/wishlist" component={Wishlist} />
      <Route path="/payment-settings" component={PaymentSettings} />
      <Route path="/checkout" component={Checkout} />
      <Route path="/orders/:id" component={OrderDetail} />
      <Route path="/orders" component={OrderHistory} />
      <Route path="/notifications" component={Notifications} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/payments" component={AdminPaymentHistory} />
      <Route path="/driver-portal" component={DriverPortal} />
      <Route path="/admin-dashboard" component={AdminDashboard} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/faq" component={Faq} />
      <Route path="/seller-guide" component={SellerGuide} />
      <Route path="/seller-support" component={SellerSupport} />
      <Route path="/profile" component={Profile} />
      <Route path="/404" component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <AnalyticsTracker />
          <PostLoginRedirect />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
