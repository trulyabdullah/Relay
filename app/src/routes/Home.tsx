export default function Home() {
	const appName = "Relay";
	return (
		<main className="intro">
			<h1>{appName}</h1>
			<p>Turn nearby screens into one shared workspace.</p>
			<nav>
				<a href="/room">Create workspace</a>
				<a href="/join">Join workspace</a>
				<a href="/demo">Try demo</a>
			</nav>
		</main>
	);
}
