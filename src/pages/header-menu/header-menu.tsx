const HeaderMenu = () => {
  const baseUrl = process.env.REACT_APP_AMAZING_BASE_URL;
  const aboutUrl = baseUrl+'/about-9'
  const pricingPlans = baseUrl+'/plans-pricing'
  const security = baseUrl+'/security-1'
  const documentation = baseUrl+'/documentation'
  const support = baseUrl+'/support'
  const blog = baseUrl+'/blog'
  return (
    <div className="header">
      <div className="logo">
        <img src="../../images/static_logo.png" alt="logo" />
      </div>
      <div className="menu-container">
        <nav className="navbar">
          <div className="nav-item"><a href={baseUrl}>Home</a></div>
          <div className="nav-item"><a href={aboutUrl}>About us</a></div>
          <div className="nav-item"><a href={baseUrl}>Product</a></div>
          <div className="nav-item"><a href={pricingPlans}>Plans & Pricing</a></div>
          <div className="nav-item">
            <div className="more-menu">
              More
              <div className="more-items">
                <ul>
                  <li><a href={security}>Security</a></li>
                  <li><a href={documentation}>FAQ</a></li>
                  <li><a href={support}>Support</a></li>
                  <li><a href={blog}>Blog</a></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="nav-item "><button className="login-menu"><a href="/login">Log In</a></button> </div>
          <div className="nav-item"><button className="sign-menu"><a href="/sign-up">Sign up free</a></button></div>
        </nav>
      </div>
    </div>
  );
};

export default HeaderMenu;