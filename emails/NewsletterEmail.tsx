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

export interface NewsletterEmailProps {
    email?: string
}

const NewsletterEmail = ({ email }: NewsletterEmailProps) => {
    const previewText = 'You are now on the EasyTo.ME list.'

    return (
        <Html lang="en" dir="ltr">
            <Head />
            <Preview>{previewText}</Preview>
            <Body style={{ margin: '0 auto', backgroundColor: '#000000', fontFamily: 'Arial, sans-serif' }}>
                <Container style={{ margin: '0 auto 40px', maxWidth: '465px', padding: '20px' }}>
                    <Heading style={{ margin: '32px 0', padding: 0, color: '#ffffff', fontSize: '24px', lineHeight: '32px', fontWeight: 400, textAlign: 'center' }}>
                        You&apos;re on the list
                    </Heading>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '20px', textAlign: 'left' }}>
                        Hello,
                    </Text>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '1.625', textAlign: 'left' }}>
                        Thanks for joining the EasyTo.ME community. We&apos;ll send occasional updates about thoughtful systems, open source, and useful tools.
                    </Text>
                    {email && (
                        <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '1.625', textAlign: 'left' }}>
                            Your subscription is active for <span>{email}</span>.
                        </Text>
                    )}
                    <Section style={{ margin: '32px 0', textAlign: 'center' }}>
                        <Button
                            style={{ display: 'inline-block', borderRadius: '6px', backgroundColor: '#ffffff', padding: '10px 20px', color: '#000000', fontSize: '14px', lineHeight: '20px', fontWeight: 600, textAlign: 'center', textDecoration: 'none' }}
                            href="https://easyto.me"
                        >
                            Visit EasyTo.ME
                        </Button>
                    </Section>
                    <Text style={{ margin: '16px 0', color: '#ffffff', fontSize: '14px', lineHeight: '20px', textAlign: 'left' }}>
                        Thanks for being here,
                        <br />
                        The EasyTo.ME team
                    </Text>
                </Container>
            </Body>
        </Html>
    )
}

export default NewsletterEmail
