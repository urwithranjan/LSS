lssMvcApp.controllerProvider.register("InvoiceRecapCtrl", ['$scope', '$http', 'commonLssService', function ($scope, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Invoice Recap");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmInvoiceRecap) != 'undefined')
        confirmLeavePage(event, $scope.frmInvoiceRecap.$dirty, commonLssService.getTarget())
    });

    //$scope.Labels = GetScreenLocalizationLabels("InvoiceRecap");
    $scope.Labels = commonLssService.getCurrentLabels();

    var profileData = localStorageService.get("userProfileData");
    var InvoiceId;
    var sReturn;
    var AttachReceipts;
    $scope.ShowReportDiv = true;
    $('#layoutHeader').hide(); //Hide the layout header.
    $('#layoutFooter').hide(); //Hide the layout footer.
    $('#btnClose').hide();

    //url Id's

    var url = window.location.hash;
    var Ids = url.substring(url.lastIndexOf('/') + 1);
    InvoiceId = Ids.split(",")[3];


        //Get Invoice Recap Letter
        $.ajax({
            url: LoadInvoiceRecapLetterAPI,
            data: {
                envId: profileData.EnvId,
                InvoiceId: InvoiceId,
                FromName: profileData.FirstName,
                Phone: "",
                EmailPath: invoiceReportEmailUrl,
                EmployeeId: profileData.EmployeeId

            },
            dataType: "json",
            async: false,
            success: function (result) {
                sReturn = result;
            }
        });

        var returnArray = sReturn.split("|");
        AssignReportContent(returnArray);



    $scope.PrintReport = function () {
        var divContents = $("#ReportContent").html();
        var printWindow = window.open('', '', 'height=1000,width=800');
        printWindow.document.write('<html><head><title>DIV Contents</title>');
        printWindow.document.write('</head><body><div style=\"\overflow:scroll;\">');
        printWindow.document.write(divContents);
        printWindow.document.write('</div></body></html>');
        printWindow.document.close();
        printWindow.print();
    };
    $scope.SendEmailMatterSummaryReport = function () {
        var IsReceiptAttached;
        var docTypeCode = "RP";
        var PdfIndicator;
        var subject = $("#SubjectMail").val();
        var ToAddr = $("#toMail").val();
        var CCAddr = $("#cCMail").val();
        var EmailText = $scope.EmailText;
        if (typeof EmailText === 'undefined') {
            EmailText = "";
        }
        if (AttachReceipts == true)
            IsReceiptAttached = "Y";
        else
            IsReceiptAttached = "N";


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

        ///Get Attachement Email File 
        $.ajax({
            url: GetRecapFileLocationAPI,
            data: {
                EnvId: profileData.EnvId,
                InvoiceId: InvoiceId,
                EmailPath: invoiceReportEmailUrl,
                FromName: profileData.FirstName,
                ContentType: PdfIndicator,
                EmployeeId:profileData.EmployeeId
            },
            dataType: "json",
            async: false,
            success: function (result) {
                ReportAttachment = result;
            }
        });
       
        ///

        var validator = $("#DivReport").kendoValidator().data("kendoValidator");
        if (validator.validate()) {
            ///

            var sendemail = $.ajax({
                url: SendmailForMatterSummaryDocumentReportAPI,
                type: 'POST',
                contentType: 'application/json; charset=utf-8',
                data: JSON.stringify({
                    ToAddress: ToAddr,
                    FromAddress: localStorageService.get("userProfileData").UserEmail,
                    CCAddress: CCAddr,
                    BCCAddress: "",
                    Subject: subject,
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
                    EmployeeId: "",
                    DateCreated: "",
                    AuthoredBy: "",
                    InvoiceId: InvoiceId,
                    ContentType: PdfIndicator,
                    AttchedReceipt: $('#IncludeReceipts').is(':checked') == false ? "N" : IsReceiptAttached,//LSS-12508 after uncheck in recap letter receipt should not get attach in mail.
                    LetterType: docTypeCode
                }),
                dataType: "json",
                async: false,
                success: function (result) {
                    $.ajax({
                        url: UpdateInvoiceFinAPI,
                        data: {
                            envId: profileData.EnvId,
                            InvoiceId: InvoiceId,
                            EmployeeId: profileData.EmployeeId
                        },
                        dataType: "json",
                        async: false,
                        success: function (result) {
                            sReturn = result;
                            bootbox.dialog({
                                message: $scope.Labels.ReportEmailSuccessMsg,
                                title: $scope.Labels.LegalSolutionsSuite,
                                buttons: {
                                    Ok: {
                                        label: "OK",
                                        callback: function () {
                                            var dialogWindow = window.parent.$('#dialog').data("kendoWindow")
                                            if (dialogWindow) {
                                                dialogWindow.close();
                                            }
                                        }
                                    }
                                }
                            });
                        }
                    });

                },
                error: function (result) {
                    //LSS-6025 - Error handled at central error handler in LSSCommon.js and alert showed from there
                    //bootbox.dialog({
                    //    message: $scope.Labels.ReportEmailFailedMsg,
                    //    title: $scope.Labels.LegalSolutionsSuite,
                    //    buttons: {
                    //        Ok: {
                    //            label: "OK",
                    //            callback: function () {
                    //            }
                    //        }
                    //    }
                    //});
                }
            });
        }
    };
}]);

function AssignReportContent(returnArray) {
    var scope = angular.element(document.getElementById("InvoiceRecapDiv")).scope();
    var ReportContent;
    var ReportFinal;
    if (returnArray[0] != "OK")
        aLetterError = returnArray;
    else {
        ReportContent = returnArray[1];
        ReportFinal = ReportContent.replace("'><nobr>", ";padding-left:85%;'><nobr>");
        $("#ReportContent").html(ReportFinal);
        scope.ToMail = returnArray[2];
        scope.CCMail = returnArray[3];
        scope.SubjectMail = returnArray[4];
        ReportAttachment = returnArray[3];
    }
}