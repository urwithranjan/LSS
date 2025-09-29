lssMvcApp.controllerProvider.register("InvoiceProcessingOptionsCtrl", ['$scope', 'commonLssService', '$http', '$stateParams', '$state', function ($scope, commonLssService, $http, $stateParams, $state) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        $scope.Labels = commonLssService.getCurrentLabels();
    commonLssService.setTitle($scope.Labels.InvoiceProcessingOptionsScreenHeader);

    var _envid = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;


    $scope.invoiceProcessingGridOptions = jQuery.extend({}, commonLssService.lssGridConfig($scope.Labels.InvoiceProcessingOptionsGridTitle, 'invoiceProcessingOptionGrid'));// load Report
    $scope.LoadInvoiceProcessingOptionData = new kendo.data.DataSource({
        type: "json",

        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getinvprocessingoptionsAPI,
                    dataType: "json",
                    data: {
                        envId: _envid
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {

                    }

                });


            },
            update: function (options) {
                preventAction = false;
                EditInvoiceProcessingOption(options.data);
            },
            create: function (options) {
                preventAction = false;
                InsertInvoiceProcessingOption(options.data);
            },
        },

        schema: {
            model: {
                id: "IAPOId",
                fields: {
                    IAPOId: { editable: false, nullable: false },
                    DivisionId: { nullable: true },
                    VendorId: { nullable: true },
                    ReviewerId: { nullable: true },
                    VendorName: { defaultValue: { index: 0 }, nullable: true },
                    MatterId: { defaultValue: 0, validation: { maxlength: 6 } },
                    CompanyName: { defaultValue: { index: 0 }, nullable: true },
                    ReviewerName: { defaultValue: { index: 0 }, nullable: true },
                    EmailApprQAReviewreqdInd: { defaultValue: "N" },
                    EmailApprDaysToWait: { defaultValue: 0, validation: { maxlength: 5 },type: "number" },
                    EmailApprThresholdAmt: {validation: {  maxlength: 5 }, defaultValue: 0, type: "number" },
                    SendApprovalEmailInd: { defaultValue: "N" },
                    CanReviewerApproveInd: { defaultValue: "Y" },
                    SendBatchEmailInd: { defaultValue: "Y" },
                    SendApprovalEmailQAReviewInd: { defaultValue: "Y" }
                }

            }
        },
        pageSize: $scope.invoiceProcessingGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });


    $scope.invoiceProcessingGridOptions.dataSource = $scope.LoadInvoiceProcessingOptionData;



    $scope.invoiceProcessingGridOptions.columns = [
        
          
        {
            field: "CompanyName", title: $scope.Labels.InvoiceProcessingOptionsDivision, editor: CompanyNameDropDownEditor, template: "#=CompanyName#", headerAttributes: { style: "white-space: normal" }, width: "140px"
        },
        {
            field: "VendorName", title: "Firm", editor: VendorNameDropDownEditor, template: "#=VendorName#", headerAttributes: { style: "white-space: normal" }, width: "140px"
        },
        {
            field: "MatterId", title: "Matter Id", headerAttributes: { style: "white-space: normal" }, width: "80px"
        },
        {
            field: "ReviewerName", title: "Reviewer", editor: ReviewerNameDropDownEditor, template: "#=ReviewerName#", headerAttributes: { style: "white-space: normal" }, width: "140px"
        },
        {
            field: "EmailApprQAReviewreqdInd", title: $scope.Labels.InvoiceProcessingOptionsReviewRequiredInd, width: 100, headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='EmailApprQAReviewreqdInd' type='radio' checked data-bind='checked:EmailApprQAReviewreqdInd' ng-model='EmailApprQAReviewreqdInd' value='Y'>&nbsp;Yes&nbsp;</label>"
            + "<label><input name='EmailApprQAReviewreqdInd' type='radio' data-bind='checked:EmailApprQAReviewreqdInd' ng-model='EmailApprQAReviewreqdInd' value='N'>&nbsp;No&nbsp;</label>"
        },
       
        {
            field: "EmailApprThresholdAmt",
            attributes: { "class": "textalignright" } , title: $scope.Labels.InvoiceProcessingOptionsEmailApprThresholdAmt, width: "95px", headerAttributes: { style: "white-space: normal" }
        },
         {
             field: "EmailApprDaysToWait",
             attributes: { "class": "textalignright" } , title: $scope.Labels.InvoiceProcessingOptionsEmailApprDaysToWait, width: "85px", headerAttributes: { style: "white-space: normal" }
         },
        {
            field: "SendApprovalEmailInd", title: $scope.Labels.InvoiceProcessingOptionsSendApprovalEmailInd, width: "130px", headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='SendApprovalEmailInd' type='radio' data-bind='checked:SendApprovalEmailInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                     + "<label><input name='SendApprovalEmailInd' type='radio' data-bind='checked:SendApprovalEmailInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "CanReviewerApproveInd", title: $scope.Labels.InvoiceProcessingOptionsCanReviewerApproveInd, width: "120px", headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='CanReviewerApproveInd' type='radio' data-bind='checked:CanReviewerApproveInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                    + "<label><input name='CanReviewerApproveInd' type='radio' data-bind='checked:CanReviewerApproveInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        
        {
            field: "SendBatchEmailInd", title: $scope.Labels.InvoiceProcessingOptionsSendBatchEmailInd, width: "110px", headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='SendBatchEmailInd' type='radio' data-bind='checked:SendBatchEmailInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                            + "<label><input name='SendBatchEmailInd' type='radio' data-bind='checked:SendBatchEmailInd' value='N'>&nbsp;No&nbsp;</label>"
        },
        {
            field: "SendApprovalEmailQAReviewInd", title: $scope.Labels.InvoiceProcessingOptionsSendApprovalEmail, width: "120px", headerAttributes: { style: "white-space: normal" },
            editor: "<label><input name='SendApprovalEmailQAReviewInd' type='radio' data-bind='checked:SendApprovalEmailQAReviewInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                                                        + "<label><input name='SendApprovalEmailQAReviewInd' type='radio' data-bind='checked:SendApprovalEmailQAReviewInd' value='N'>&nbsp;No&nbsp;</label>"
        },
             {
                 command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                    {
                        name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteItem
                    },
                 ], width: "100px"
             },
    ];

    $scope.invoiceProcessingGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.invoiceProcessingGridOptions.autobind = true;
    $scope.invoiceProcessingGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };


    $scope.invoiceProcessingGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.invoiceProcessingGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.invoiceProcessingGridOptions.dataBound = function () {
        commonLssService.CheckGrid($scope.Labels.InvoiceProcessingOptionsGridTitle, 'invoiceProcessingOptionGrid');
        preventAction = false;
    };

    function InsertInvoiceProcessingOption(options) {        
        var divisionId = (options.CompanyName) ? options.CompanyName.DivisionId : options.DivisionId;
        var vendorId = (options.VendorName) ? options.VendorName.VendorId : options.VendorId;
        var reviewerId = (options.ReviewerName) ? options.ReviewerName.EmployeeId : options.ReviewerId;

        if (validations(options, divisionId, vendorId))
        {
            if (checkDuplicateIds(options, divisionId, vendorId))
            {
                if (divisionId == null)
                    divisionId = 0;

                if (vendorId == null)
                    vendorId = 0;

                if (reviewerId == null)
                    reviewerId = 0;

                $.ajax({
                    url: insertinvoiceapprprocessingoptionsAPI,
                    dataType: "json",
                    data: {
                        iEnvId: _envid,
                        DivisionId: divisionId,
                        FirmId: vendorId,
                        MatterId: options.MatterId,
                        ReviewerId: reviewerId,
                        EmailApprQAReviewreqdInd: options.EmailApprQAReviewreqdInd,
                        EmailApprThresholdAmt: options.EmailApprThresholdAmt,
                        EmailApprDaysToWait: options.EmailApprDaysToWait,
                        SendApprovalEmailInd: options.SendApprovalEmailInd,
                        CanReviewerApproveInd: options.CanReviewerApproveInd,
                        SendBatchEmailInd: options.SendBatchEmailInd,
                        SendApprovalEmailQAReviewInd: options.SendApprovalEmailQAReviewInd,
                        sEmployeeID: EmployeeId

                    },
                    async: false,
                    cache: false,
                    success: function (result)
                    {
                        
                        if (result == -1)
                        {
                            bootbox.alert({ message: $scope.Labels.InvoiceProcessingOptionsValidationMsg8, title: $scope.Labels.InvoiceProcessingOptionsAlert })
                        }
                        else {
                            var grid = $("#invoiceProcessingOptionGrid").data("kendoGrid");
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("PRIMARY KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: options.CompanyName.CompanyName + $scope.Labels.InvoiceProcessingOptionsDuplicateMsg,
                                title: $scope.Labels.InvoiceProcessingOptionsError
                            });
                        }
                    }
                });
           }
        }
    }

    function validations(options, divisionId, vendorId) {

        var strMessage = $scope.Labels.InvoiceProcessingOptionsValidationMsg + "<br>" + "<br>";
        var returnValue = true;
                
        if (isNaN(options.EmailApprThresholdAmt) === true || options.EmailApprThresholdAmt === "") {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg1 + "<br>"
            returnValue = false;
        }
        if (numberOnly(options.EmailApprDaysToWait) === false) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg2 + "<br>"
            returnValue = false;
        }
        if (numberOnly(options.MatterId) === false) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg4 + "<br>"
            returnValue = false;
        }
        if ((options.MatterId == 0) && (!divisionId) && (!vendorId)) {
            strMessage = strMessage + " " + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg7 + "<br>"
            returnValue = false;
        }

        if (returnValue === false)
            bootbox.alert({
                message: strMessage, title: $scope.Labels.InvoiceProcessingOptionsAlert })

        return returnValue;
    }

  

    function numberOnly(dataValue)
    {
        var numbersOnly = /^\d+$/;
        if (numbersOnly.test(dataValue))
            return true;
        
        return false;
    }
    

    function checkDuplicateIds(options, currentDivisionId, currentVendorId) {
        var strMessage = $scope.Labels.InvoiceProcessingOptionsValidationMsg + "<br>" + "<br>";

        
        var sameMatter = $.grep($scope.invoiceProcessingGridOptions.dataSource.data(), function (data) {
            return ((data.MatterId == options.MatterId) && (options.MatterId != 0) && (data.IAPOId != options.IAPOId));
        });
        if (sameMatter && sameMatter.length > 0) {
            bootbox.alert({
                message: strMessage + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg5,
                title: "Alert"
            })
            return false;
        }

        var sameFirm = $.grep($scope.invoiceProcessingGridOptions.dataSource.data(), function (data) {
            return (data.VendorId == currentVendorId) && (currentVendorId) && (data.IAPOId != options.IAPOId) && (data.MatterId == options.MatterId)
                && ((data.DivisionId == currentDivisionId) || ((!currentDivisionId) && (!data.DivisionId)));
        });
        if (sameFirm && sameFirm.length > 0) {
            bootbox.alert({
                message: strMessage + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg6,
                title: "Alert"
            })
            return false;
        }

        var sameDivision = $.grep($scope.invoiceProcessingGridOptions.dataSource.data(), function (data) {
            return (data.DivisionId == currentDivisionId) && (data.IAPOId != options.IAPOId) && ((!currentVendorId) && (!data.VendorId) && (!options.MatterId) && (!data.MatterId));
        });
        if (sameDivision && sameDivision.length > 0) {
            bootbox.alert({
                message: strMessage + "\u2022" + $scope.Labels.InvoiceProcessingOptionsValidationMsg3,
                title: "Alert"
            })
            return false;
        }

        return true;
    }

    function EditInvoiceProcessingOption(options) {
        
        var divisionId; 
        var vendorId;
        var reviewerId;
        
        if (options.CompanyName == "") {
            divisionId = 0;
        } else {
            divisionId = (typeof options.CompanyName === 'string') ? options.DivisionId : options.CompanyName;
        }

        if (options.VendorName == "") {
            vendorId = 0;
        } else {
            vendorId = (typeof options.VendorName === 'string') ? options.VendorId : options.VendorName;
        }

        if (options.ReviewerName == "") {
            reviewerId = 0;
        } else {
            reviewerId = (typeof options.ReviewerName === 'string') ? options.ReviewerId : options.ReviewerName;
        }

        if (validations(options, divisionId, vendorId)) {
            if (checkDuplicateIds(options, divisionId, vendorId)) {
                $.ajax({
                    url: updateinvoiceApprprocessingoptionsAPI,
                    dataType: "json",
                    data: {
                        iEnvId: _envid,
                        IAPOId: options.IAPOId,
                        DivisionId: divisionId,
                        FirmId: vendorId,
                        MatterId: options.MatterId,
                        ReviewerId: reviewerId,
                        EmailApprQAReviewreqdInd: options.EmailApprQAReviewreqdInd,
                        EmailApprThresholdAmt: options.EmailApprThresholdAmt,
                        EmailApprDaysToWait: options.EmailApprDaysToWait,
                        SendApprovalEmailInd: options.SendApprovalEmailInd,
                        CanReviewerApproveInd: options.CanReviewerApproveInd,
                        SendBatchEmailInd: options.SendBatchEmailInd,
                        SendApprovalEmailQAReviewInd: options.SendApprovalEmailQAReviewInd,
                        sEmployeeID: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == -1) {
                            bootbox.alert({ message: $scope.Labels.InvoiceProcessingOptionsValidationMsg8, title: $scope.Labels.InvoiceProcessingOptionsAlert })
                        }
                        else {
                            var grid = $("#invoiceProcessingOptionGrid").data("kendoGrid");
                            grid.dataSource.read();
                        }
                    },
                    error: function (result) {
                    }
                });
            }            
        }
    }

    function deleteItem(e) {
        
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.InvoiceProcessingOptionsDeleteMsg + dataItem.CompanyName + $scope.Labels.InvoiceProcessingOptionsDeleteMsg1,
            title: $scope.Labels.InvoiceProcessingOptionsAlert,
            buttons: {
                Yes: {
                    label: $scope.Labels.InvoiceProcessingOptionsYeslabel,
                    callback: function () {
                        var iapoId = dataItem.IAPOId;
                        $.ajax({
                            url: deleteInvoiceApprProcessingOptionsAPI,
                            data: {
                                iEnvId: _envid,
                                iapoId: iapoId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#invoiceProcessingOptionGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.InvoiceProcessingOptionsNolabel,
                    callback: function () {

                    }
                }
            }
        });

    }

    $scope.invoiceProcessingGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false)
        {
            
            var dropdownlist = $("#DivisionId").data("kendoComboBox");
            
            var dropdownlistVendor = $("#VendorId").data("kendoComboBox");

            var numericNameExistsAsId = $.grep($scope.VendorNameDatasource.data(), function (data) {
                return ((data.VendorId == e.model.VendorName));
            });

            if (numericNameExistsAsId && numericNameExistsAsId.length > 0) {
                var correctVendor = $.grep($scope.VendorNameDatasource.data(), function (data) {
                    return ((data.VendorId == e.model.VendorId));
                });
                dropdownlistVendor.select($scope.VendorNameDatasource.data().indexOf(correctVendor[0]));
            }
        }
    }


    //Load division dropdown while adding 
    function CompanyNameDropDownEditor(container, options) {
        
        var CompanyNameDatasouce = null;
        $.ajax({
            url: getSystemProcessingOptionDivisionsAPI,
            dataType: "json",
            data: {
                Envid: _envid,
                Empid: EmployeeId
            },
            async: false,
            cache: false,
            success: function (result) {
                CompanyNameDatasouce = result;

            },
            error: function (result) {
            }
        });

        $scope.CompanyNameDatasouce = new kendo.data.DataSource({
            type: "json",
            data: CompanyNameDatasouce
        });

        $('<input id="DivisionId"  name="DivisionId"   data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataSource: $scope.CompanyNameDatasouce,
                dataTextField: "CompanyName",
                dataValueField: "DivisionId",
                //select: function (ev) {                    
                //    options.DivisionId = this.dataItem(ev.item.index()).DivisionId;
                //    options.CompanyName = this.dataItem(ev.item.index()).CompanyName;
                //}
            });
    }
    
    function ReviewerNameDropDownEditor(container, options) {

        var ReviewerNameDatasource = null;

        $.ajax({
            url: getApprovalSupportDataAPI,
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                ReviewerNameDatasource = result.Approvers;
            },
            error: function (result) {
            }
        });

        $scope.ReviewerNameDatasource = new kendo.data.DataSource({
            type: "json",
            data: ReviewerNameDatasource
        });

        $('<input id="ReviewerId"  name="ReviewerId" data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataSource: $scope.ReviewerNameDatasource,
                dataTextField: "Approver",
                dataValueField: "EmployeeId"
            });
    }

    function VendorNameDropDownEditor(container, options) {

        var VendorNameDatasource = null;
        $.ajax({
            url: getVendorsAPI,
            dataType: "json",
            data: {
                envId: _envid,
                compId: localStorageService.get("userProfileData").CompanyId,
                compType: localStorageService.get("userProfileData").CompanyTypeCode
            },
            async: false,
            cache: false,
            success: function (result) {
                VendorNameDatasource = result;
            },
            error: function (result) {
            }
        });

        $scope.VendorNameDatasource = new kendo.data.DataSource({
            type: "json",
            data: VendorNameDatasource
        });

        $('<input id="VendorId"  name="VendorId"   data-bind="value:' + options.field + '"/>')
            .appendTo(container)
            .kendoComboBox({
                autoBind: true,
                dataSource: $scope.VendorNameDatasource,
                dataTextField: "VendorName",
                dataValueField: "VendorId",
                //select: function (event) {
                //    
                //    options.VendorId = this.dataItem(event.item.index()).VendorId;
                //    options.VendorName = this.dataItem(event.item.index()).VendorName;
                //}
            });
    }

    });
}]);