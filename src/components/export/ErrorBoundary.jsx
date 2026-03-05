import React from 'react';

export class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, info: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, info) {
        console.error('ErrorBoundary caught:', error, info);
        this.setState({ info });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '40px', background: '#990000', color: 'white', zIndex: 99999, width: '100%', height: '100%', overflow: 'auto' }}>
                    <h1>React Rendering Error 💣</h1>
                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', margin: '20px 0', background: 'rgba(0,0,0,0.5)', padding: '20px' }}>
                        {this.state.error?.toString()}
                    </pre>
                    <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '12px' }}>
                        {this.state.info?.componentStack}
                    </pre>
                </div>
            );
        }
        return this.props.children;
    }
}
