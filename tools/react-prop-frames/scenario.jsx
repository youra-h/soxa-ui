import { Profiler, useState, version } from 'react'
import { createRoot } from 'react-dom/profiling'
import { Button, Input } from '@soxa-ui/react'

const samples = []

function record(kind) {
	const parent = document.querySelector('output').textContent
	const disabled = document.querySelector('.so-button').disabled
	const value = document.querySelector('input').value

	samples.push({ kind, time: performance.now(), parent, disabled, value })
}

function Scenario() {
	const [step, setStep] = useState(0)

	function advance() {
		record('start')
		setStep(step + 1)
	}

	return (
		<>
			<button id="click" onClick={advance}>
				Click
			</button>
			<button id="timer" onClick={() => setTimeout(advance, step % 17)}>
				Timer
			</button>
			<output>{step}</output>
			{Array.from({ length: window.rows }, (_, index) => (
				<div key={index}>
					<Button disabled={step % 2 === 1}>Save</Button>
					<Input value={String(step)} />
				</div>
			))}
		</>
	)
}

createRoot(document.getElementById('root')).render(
	<Profiler id="controls" onRender={() => record('commit')}>
		<Scenario />
	</Profiler>,
)

function frame() {
	if (samples.length) record('frame')
	requestAnimationFrame(frame)
}

requestAnimationFrame(frame)
window.trace = { samples, version }
