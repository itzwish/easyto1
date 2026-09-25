import * as React from 'react'
import {
    Body,
    Button,
    Container,
    Head,
    Heading,
    Html,
    Preview,
    Section,
    Text
} from 'react-email'

export interface WelcomeEmailProps {
    name?: string
    username?: string
    company?: string
}

const WelcomeEmail = ({
    name,
    username,
    company = 'EasyTo.ME'
}: WelcomeEmailProps) => {
    const recipientName = name || username || 'there'
    const previewText = `We received your message, ${recipientName}!`

    return (
        <Html lang="en" dir="ltr">
            <Head />
            <Preview>{previewText}</Preview>
            <Body style={{ margin: '0 auto', backgroundColor: '#000000', fontFamily: 'Arial, sans-serif' }}>
                <Container style={{ margin: '0 auto 40px', maxWidth: '465px', padding: '20px' }}>
                    <Heading style={{ margin: '32px 0', padding: 0, color: '#ffffff', fontSize: '24px', lineHeight: '32px', fontWeight: 400, textAlign: 'center' }}>
                        We received your message
                    </Heading>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '20px', textAlign: 'left' }}>
                        Hello {recipientName},
                    </Text>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '1.625', textAlign: 'left' }}>
                        Thanks for reaching out. Your message is safely with the {company} team, and we will review it shortly. We will get back to you with a clear next step.
                    </Text>
                    <Section style={{ margin: '32px 0', textAlign: 'center' }}>
                        <Button
                            style={{ display: 'inline-block', borderRadius: '6px', backgroundColor: '#ffffff', padding: '10px 20px', color: '#000000', fontSize: '14px', lineHeight: '20px', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }}
                            href="mailto:team@easyto.me"
                        >
                            Reply to {company}
                        </Button>
                    </Section>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '20px', textAlign: 'left' }}>
                        Cheers,
                        <br />
                        The {company} team
                    </Text>
                </Container>
            </Body>
        </Html>
    )
}

export default WelcomeEmail
