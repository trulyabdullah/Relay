import Home from "./routes/Home";
import Join from "./routes/Join";
import Room from "./routes/Room";
import Demo from "./routes/Demo";

function App() {
	const pathname = window.location.pathname;
	switch (pathname) {
		case "/":
			return <Home />;
		case "/join":
			return <Join />;
		case "/room":
			return <Room />;
		case "/demo":
			return <Demo />;
		default:
			return (
				<main className="intro">
					<h1>404 — Page not found</h1>
					<a href="/">Back to home</a>
				</main>
			);
	}
}

export default App;
