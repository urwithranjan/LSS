lssMvcApp.controllerProvider.register("PrevRecapMatterCtrl", ['$scope', '$timeout', '$filter',  'commonLssService', function ($scope, $timeout, $filter, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Previous Recap Matter");
    
    $scope.Labels = commonLssService.getCurrentLabels();
    kendo.ui.progress($(document.body), true);
    var profileData = localStorageService.get("userProfileData");
    var InvoiceId = localStorageService.get("InvoiceForMatter");
    var sReturn;
    var AttachReceipts; 
    $scope.currentDate = $filter('date')(new Date(), 'MM/dd/yyyy');  
    $scope.MailTo = profileData.UserEmail;
    $scope.showMailPanel = false;
    var separator = "|";
    var msgEmailTo = "";
    var notesval = "";

    // var url = window.location.hash;
    //var Ids = url.substring(url.lastIndexOf('/') + 1);
    //InvoiceId = Ids.split(",")[3];
    if (InvoiceId ==null)
        InvoiceId = localStorageService.get("selectedinvoices");
    $scope.reportSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: {
                url: PreviewInvReportAPI,
                dataType: 'json',
                data: {
                    envId: profileData.EnvId,
                    InvoiceId: InvoiceId,
                    FromName: profileData.FirstName,
                    Phone: "",
                    EmailPath: invoiceReportEmailUrl,
                    EmployeeId: profileData.EmployeeId
                }
            }
        },
        schema: {
            model: {
                id: "",
                fields: {
                    Header: { type: "string" },
                    Summary: { type: "string" }
                }
            }
        },
        autoSync: true,
        requestEnd: function (e) {        
            $scope.ReportData = e.response;

            if ($scope.ReportData != '') {
                $scope.Subject = $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterName + '_' + $scope.ReportData.Header.ReconsiderationLetterMatterData.ClaimNumber
                    + '_' + $scope.ReportData.Header.ReconsiderationLetterMatterData.FirmInvoiceId;

                $scope.DivisionAndOffice = ($scope.ReportData.Header.DivisionAddress != null)
                    ? $scope.ReportData.Header.DivisionAddress.Division + ' - ' + $scope.ReportData.Header.DivisionAddress.DivisionOffice
                    : '';

                var feeSummaryLine = $scope.ReportData.Summary.SummaryLineItems.filter(function (obj) {
                    return obj.LineItemTypeCd == 'F';
                });

                $scope.showFeesSummary = (feeSummaryLine.length > 0);

                var expenseSummaryLine = $scope.ReportData.Summary.SummaryLineItems.filter(function (obj) {
                    return obj.LineItemTypeCd == 'E';
                });

                $scope.showExpensesSummary = (expenseSummaryLine.length > 0);

                var formatter = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                    minimumFractionDigits: 2,
                });

                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceFees = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceFees);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceExpenses = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceExpenses);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceTotal = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.InvoiceTotal);

                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterFees = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterFees);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterExpenses = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterExpenses);
                $scope.ReportData.Header.ReconsiderationLetterMatterData.MatterTotal = formatter.format($scope.ReportData.Header.ReconsiderationLetterMatterData.MatterTotal);

                $scope.ReportData.Summary.CurrentPayAmount = formatter.format($scope.ReportData.Summary.CurrentPayAmount);
                for (var i = 0; i < $scope.ReportData.Summary.SummaryLineItems.length; i++) {
                    $scope.ReportData.Summary.SummaryLineItems[i].SubmittedAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].SubmittedAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].RcoAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].RcoAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].FinalAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].FinalAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].PayableAmount = formatter.format($scope.ReportData.Summary.SummaryLineItems[i].PayableAmount);
                    $scope.ReportData.Summary.SummaryLineItems[i].Reduction = formatter.format($scope.ReportData.Summary.DetailLineItems[i].Reduction);
                }

                //$("#ReportContent").html($('#divTab').innerHTML);
            } else {
                //bootbox.alert({
                //    message: $scope.Labels.NoFRsMessage,
                //    title: "Information"
                //});
                showLssNotification("", $scope.Labels.NoFRsMessage, 'warning');
            }

            $scope.ReportData.Summary.TotalFees.SubmittedAmount = formatter.format($scope.ReportData.Summary.TotalFees.SubmittedAmount);
            $scope.ReportData.Summary.TotalFees.RcoAmount = formatter.format($scope.ReportData.Summary.TotalFees.RcoAmount);
            $scope.ReportData.Summary.TotalFees.FinalAmount = formatter.format($scope.ReportData.Summary.TotalFees.FinalAmount);
            $scope.ReportData.Summary.TotalFees.PayableAmount = formatter.format($scope.ReportData.Summary.TotalFees.PayableAmount);

            $scope.ReportData.Summary.TotalExpenses.SubmittedAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.SubmittedAmount);
            $scope.ReportData.Summary.TotalExpenses.RcoAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.RcoAmount);
            $scope.ReportData.Summary.TotalExpenses.FinalAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.FinalAmount);
            $scope.ReportData.Summary.TotalExpenses.PayableAmount = formatter.format($scope.ReportData.Summary.TotalExpenses.PayableAmount);

            $scope.ReportData.Summary.GrandTotal.SubmittedAmount = formatter.format($scope.ReportData.Summary.GrandTotal.SubmittedAmount);
            $scope.ReportData.Summary.GrandTotal.RcoAmount = formatter.format($scope.ReportData.Summary.GrandTotal.RcoAmount);
            $scope.ReportData.Summary.GrandTotal.FinalAmount = formatter.format($scope.ReportData.Summary.GrandTotal.FinalAmount);
            $scope.ReportData.Summary.GrandTotal.PayableAmount = formatter.format($scope.ReportData.Summary.GrandTotal.PayableAmount);

            for (var i = 0; i < $scope.ReportData.Summary.DetailLineItems.length; i++) {
                $scope.ReportData.Summary.DetailLineItems[i].Rate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].Rate);
                $scope.ReportData.Summary.DetailLineItems[i].OriginalAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].OriginalAmount);
                $scope.ReportData.Summary.DetailLineItems[i].AuditedRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].AuditedRate);
                $scope.ReportData.Summary.DetailLineItems[i].AuditedAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].AuditedAmount);
                $scope.ReportData.Summary.DetailLineItems[i].FinalRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].FinalRate);
                $scope.ReportData.Summary.DetailLineItems[i].FinalAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].FinalAmount);
                $scope.ReportData.Summary.DetailLineItems[i].ReconsiderationRate = formatter.format($scope.ReportData.Summary.DetailLineItems[i].ReconsiderationRate);
                $scope.ReportData.Summary.DetailLineItems[i].PaymentAmount = formatter.format($scope.ReportData.Summary.DetailLineItems[i].PaymentAmount);
                $scope.ReportData.Summary.DetailLineItems[i].Reduction = formatter.format($scope.ReportData.Summary.DetailLineItems[i].Reduction);
            }
            for (var i = 0; i < $scope.ReportData.Summary.TimekeeperData.length; i++) {

                $scope.ReportData.Summary.TimekeeperData[i].Rate = formatter.format($scope.ReportData.Summary.TimekeeperData[i].Rate);
            }
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $scope.EmailBodyContent = document.getElementById("ReportBody").outerHTML;
            loadPdfReport($('#ReportBody')[0].innerHTML, '#pdfContainer');
        }
    });


    $('#ReportBody').hide();
    kendo.ui.progress($(document.body), true);
   setTimeout(function () { $scope.reportSource.read(); }, 100); 

    $scope.buildFunc = function(){
        $.ajax({
            url: BuildInvoiceRecapLetterAPI,
            data: {
                iEnvId: profileData.EnvId,
                invoiceId: InvoiceId,
                firstname: profileData.FirstName,
                lastname: profileData.LastName,
                phoneno: "",
                phase: "RecapReport",
                notes: notesval,
                versionno: "",
                Url: invoiceReportEmailUrl,
                flag: "1"

            },
            dataType: "json",
            async: false,
            success: function (result) {
                if (result != null) {
                    var returnArray = result.split(separator);
                    AssignReportContent(returnArray);
                    ReportContent = result;
                }           

            }
        });
    }();

    $scope.BCCMail = "";
    function AssignReportContent(returnArray) {
      
        if (returnArray[0] != "OK")
            aLetterError = returnArray;
        else {
            if (returnArray.length === 5) {

                $scope.ReportContent = returnArray[1];
                $scope.ToMail = returnArray[2];
                $scope.CCMail = returnArray[3];
                $scope.BCCMail = "";
                $scope.SubjectMail = returnArray[4];
                $scope.EmailNotes = "Please review the attached document.";


            } else {
                $scope.ReportContent = returnArray[1];
                $scope.ToMail = returnArray[2];
                $scope.CCMail = returnArray[3];
                $scope.SubjectMail = returnArray[4];
            }
        }


    }

    function isValidEmailAddress(emailAddress) {
        var rc = true;
        var emailAddrArray = emailAddress.split(new RegExp("[,;]"));
        var len_emailAddr = emailAddrArray.length;
        for (var ij = 0; ij < len_emailAddr; ij++) {
            if (isValidEmailAddress1(emailAddrArray[ij]) === false) {
                rc = false;
            }
        }
        return rc;
    }

    function isValidEmailAddress1(emailPart) {

        var re = /^.+@[a-zA-Z0-9_-]+.+(\.\w+)+$/;
        var count = 0;
        var cntReg = 0;
        if (re.test(emailPart.replace(/^\s+|\s+$/g, "")) == true) {
            for (cntReg = 0; cntReg < emailPart.length; cntReg++) {
                if (emailPart.charAt(cntReg) === '@')
                    count = count + 1;
                if (count > 1)
                    break;
            }
            if (count > 1) return false;
            else return true;
        }
        else
            return false;
    }

    $scope.closeReport = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");

    };


    $scope.SendEmailMatterSummaryReport = function () {
      
        var PdfIndicator;
        var desc = "Recap Letter - Invoice: " + InvoiceId;
        var ToAddr = $("#mailTo").val();
        var CCAddr = $("#mailCC").val();
        var BCcAddr = $("#mailBCC").val();
        var mailNotes = $("#EmailNotes").val();
        var EmailText = $scope.EmailNotes
        var addinfoVal = $("#txtAddnInfo").val();
        if (typeof EmailText === 'undefined') {
            EmailText = "";
        }

        var ReportHeader = $("#divemailsinfo")[0];
        var mailFrom = $("#divemailsinfo").find("#fromMail")[0];
        var mailTo = $("#divemailsinfo").find("#mailTo")[0];
        var mailCC = $("#divemailsinfo").find("#mailCC")[0];
        var mailBCC = $("#divemailsinfo").find("#mailBCC")[0];
        var mailSubject = $("#divemailsinfo").find("#subject")[0];
        mailFrom.val = localStorageService.get("userProfileData").UserEmail;

        var validator = commonLssService.EmailValidation(ReportHeader, mailFrom, mailTo, mailCC, mailBCC, mailSubject);

        //if (ToAddr == '') {
        //    showLssMessage("", "At least one valid email address is required in the 'To' field");
        //    return;
        //}
        //if (!isValidEmailAddress(ToAddr)) {
        //    showLssMessage("", "Please enter valid email address in the 'To' field");
        //    return;
        //}
        //if ((CCAddr != '') && !isValidEmailAddress(CCAddr)) {
        //    showLssMessage("", "Please enter valid email address in the 'Cc' field");
        //    return;
        //}

        //if ((BCcAddr != '') && !isValidEmailAddress(BCcAddr)) {
        //    showLssMessage("", "Please enter valid email address in the 'Bcc' field");
        //    return;
        //}


        if (validator.validate()) {
        var body = $scope.EmailBodyContent;
        body = body.trim().replace(/>\s+</g, '><');
       
        //GET PDF INDICATOR
        $.ajax({
            url: PdfIndicatorAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: InvoiceId,
            },
            dataType: "json",
            async: false,
            success: function (result) {
              
                PdfIndicator = result;
            }
        });
        //Get Attachement Email File 
        $.ajax({
            url: GetRecapFileLocationAPI,
            data: {
                EnvId: profileData.EnvId,
                InvoiceId: InvoiceId,
                EmailPath: invoiceReportEmailUrl,
                FromName: profileData.FirstName,
                ContentType: PdfIndicator,
                EmployeeId: profileData.EmployeeId,
                addinfo: addinfoVal,
		        scalledBy: 'RecapReport',
              
            },
            dataType: "json",
            async: false,
           
            success: function (result) {
               
                ReportAttachment = result;
            }
        });
      
        var dt = new Date();
        var sendemail = $.ajax({

            url: SendmailForMatterSummaryDocumentReportAPI,type: 'POST',
            contentType: 'application/json; charset=utf-8',
            data: JSON.stringify({
                ToAddress: ToAddr,
                FromAddress: localStorageService.get("userProfileData").UserEmail,
                CCAddress: CCAddr,
                BCCAddress: BCcAddr,
                Subject: $scope.SubjectMail,
                EmailBody: EmailText,
                FileAttachment: ReportAttachment,
                Environment: localStorageService.get("userProfileData").EnvId,
                FromUser: ReportAttachment,
                DocumentType: "",
                DocumentText: "",
                DocumentName: "",
                DocumentFileName: "",
                DocumentDescription: "",
                Keyword: "",
                MatterId: "",
                EmployeeId: profileData.EmployeeId,
                DateCreated: dt.getMonth() + "/" + dt.getDay() + "/" + dt.getFullYear(),
                AuthoredBy: profileData.FirstName,
                InvoiceId: InvoiceId,
                ContentType: PdfIndicator,
                AttchedReceipt: "Y",
                LetterType: 'RP'
            }),
            dataType: "json",
            async: false,
            success: function (result) {
                //bootbox.dialog({
                //    message: "Report Sent Successfully",
                //    buttons: {
                //        Ok: {
                //            label: "OK",
                //            callback: function () {
                //                $scope.closeReport();
                //            }
                //        }
                //    }
                //});
                showLssNotification('', "Report Sent Successfully", 'success');
                $scope.closeReport();
            },
            error: function (result) {
                //bootbox.dialog({
                //    message: $scope.Labels.ReportEmailFailedMsg,
                //    buttons: {
                //        Ok: {
                //            label: "OK",
                //            callback: function () {


                //            }
                //        }
                //    }
                //});
                //LSS-6025 - Error handled at central error handler in LSSCommon.js and alert showed from there
                //showLssNotification('', $scope.Labels.ReportEmailFailedMsg, 'Error');
            }
        });
    }
    }

      $scope.showMail = function () {
        $scope.showMailPanel = true;
        SetFocus('mailTo', 1000, 1);
    }


    $scope.cancelEmail = function () {
        $scope.showMailPanel = false;
    }

    $scope.print = function () {
        var divContents = $("#ReportContent").html();
        var printWindow = window.open('', '', 'height=1000,width=800');
        printWindow.document.write('<html><head><title>DIV Contents</title>');
        printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
        printWindow.document.write(divContents);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    }

}]);