package ee.joeltek.match_me.dev;

import org.springframework.context.annotation.Profile;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ResponseBody;

@Profile("dev")
@Controller
public class DevController {


    @GetMapping(value = "/seeder", produces = MediaType.TEXT_HTML_VALUE)
    @ResponseBody
    public String simpleDataAdministrationPanel(){
        return """
                <html>
                <header><title>Welcome</title></header>
                <body>
                Hello world
                </body>
                </html>""";
    }
}
