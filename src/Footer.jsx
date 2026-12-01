import './Footer.css';

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-bottom">
        <p className="footer-copyright">&copy; {new Date().getFullYear()} União Transportes. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}

export default Footer;
