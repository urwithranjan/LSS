lssMvcApp.controllerProvider.register("addWitnessCtrl", ['$scope', '$controller', '$rootScope', '$parse', '$http', 'commonLssService', '$filter', '$uibModal', '$timeout', function ($scope, $controller, $rootScope, $parse, $http, commonLssService, $filter, $uibModal, $timeout) {
    updateTokens();
    $scope.RateTypeDetails = [];
    var matternoteURL = "Views/Tools/ExpertWitness/_AddMatterNote.html";
    var matterlookupURL = "Views/Tools/ExpertWitness/_MatterClaimLookup.html";
    $scope.formvisivle = true;
    $scope.notformvisivle = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    var envid = localStorageService.get("userProfileData").EnvId;
    var expertwitnessid = localStorageService.get("ExpertId");
    var flagforadd = localStorageService.get("flagforadd");
    $scope.maxDate = new Date();
    var addressDialog = $("#addressDialog");
    addressDialog.hide();
    //manika
    $scope.MelissaAutoComplete = function () {

        var _AddressVerificationConfig;
        _AddressVerificationConfig = commonLssService.getAddressVerificationConfig();
        if (_AddressVerificationConfig === undefined || _AddressVerificationConfig === null || _AddressVerificationConfig.length === 0) {
            return;
        }
        var controlObj = {};
        var pageName = "";

        controlObj.Address1 = $("#address1");
        controlObj.Address2 = $("#address2");
        controlObj.Address3 = $("#address3");
        controlObj.City = $("#City");
        controlObj.State = $('#stateCtrl').data('kendoComboBox');
        controlObj.PostalCode = $("#PostalCode");
        controlObj.Country = $('#countryCtrl').data('kendoComboBox');
        controlObj.pageName = 'Directory';
        controlObj.addressDialog = $("#addressDialog");
        controlObj.Address1Class = ".input-address1";
        controlObj.AddressVerifiedByMelissa = $("#hdnAddressVerifiedByMelissa");
        controlObj.MelissaOriginalAddress = $("#hdnMelissaOriginalAddress");
        controlObj.pageId = $("#EPTWS");

        $.ajax({
            url: getAllCompaniesAddress,
            data: {
                envId: localStorageService.get("userProfileData").EnvId,
                page_Name: controlObj.pageName
            },
            dataType: "json",
            success: function (result) {
                commonLssService.MelissaAutoComplete(controlObj, result);
            },
            error: function (result) {
            }
        });
        $scope.controlObj = controlObj;
    }
    $scope.EnableVerAddressBtn = function () {
        //if ($scope.isVerifiedAddress != undefined && $scope.isVerifiedAddress != null && $scope.isVerifiedAddress != "" && $scope.isVerifiedAddress == true) {
        //    $(".btnVerifyAddress").removeClass("btn-disable");
        //    $scope.isVerifiedAddress = false;
        //}       

        var editedAddress = $("#address1").val() + $("#address2").val() + $("#address3").val() + $("#City").val() + $('#stateCtrl').data('kendoComboBox').value() + $('#countryCtrl').data('kendoComboBox').text() + $("#PostalCode").val();
        if (editedAddress.replace(/\s/g, '') == $("#hdnMelissaOriginalAddress").val()) {
            $("#hdnAddressVerifiedByMelissa").val('Y')
        }
        else {
            $("#hdnAddressVerifiedByMelissa").val('N')
        }
    };
    if (flagforadd == 'true') {
        $scope.formvisivle = true;
        $scope.notformvisivle = false;
        $scope.icon = "mdi-account-card-details";
        $scope.hdr = $scope.Labels.addexperthdr;
        $scope.desc = $scope.Labels.adddetailshdr;
        $scope.isupdate = false;
    }
    else {
        $scope.icon = "mdi-account-settings";
        $scope.hdr = $scope.Labels.exprtwitnessdetail;
        $scope.formvisivle = false;
        $scope.notformvisivle = true;
        $scope.desc = $scope.Labels.editexpertdesc;
        $scope.isupdate = true;
    }

    $scope.callgetwitness = function () {

        $.ajax({
            url: getwitnessdataAPI,
            data: {
                envId: envid,
                expertid: expertwitnessid

            },
            async: false,
            dataType: "json",
            success: function (result) {
                $scope.maindata = result;
                $scope.ExpertWitnessInfo = angular.copy(result.ExpertWitnessInfo);
                $scope.RateTypeDetails = angular.copy(result.RateType);
                $scope.SchoolDegreeDetails = angular.copy(result.CollegeDegree);
                $scope.MatterclaimDetails = angular.copy(result.MatterClaim);
                $scope.MatterclaimDetails = angular.copy(result.MatterClaim);
                $scope.states = result.States;
                $scope.viewallRateTypeDetails = result.RateAll;
                $scope.Notes = result.Notes;
                if ($scope.SchoolDegreeDetails.length < 0) {
                    $scope.SchoolDegreeDetails = [];
                }
                $.ajax({
                    url: GetwitnessSupportdataAPI,
                    data: {
                        envId: envid,
                    },
                    dataType: "json",
                    success: function (result) {
                        $("#countryCtrl").kendoComboBox({
                            dataTextField: "Country",
                            dataValueField: "CountryID",
                            placeholder: $scope.Labels.placeholder,
                            dataSource: {
                                data: result.Country
                            }
                        });
                        if ($scope.ExpertWitnessInfo.CountryID == "" || $scope.ExpertWitnessInfo.CountryID == null)
                            $scope.ExpertWitnessInfo.CountryID = "USA";
                        var countryCtrl = $('#countryCtrl').data("kendoComboBox");
                        if ((countryCtrl !== undefined) && (countryCtrl !== null)) {
                            countryCtrl.select(function (dataItem) {
                                return dataItem.CountryID === $scope.ExpertWitnessInfo.CountryID;
                            });
                        }
                        //$("#stateCtrl").kendoComboBox({
                        //    dataTextField: "State",
                        //    dataValueField: "StateId",
                        //    placeholder: "No Selecttion",
                        //    dataSource: {
                        //        data: result.State
                        //    }
                        //});

                        countryCtrl.bind('change', $scope.countryCtrlComboBoxOnchange);
                        $scope.countryCtrlComboBoxOnchange();
                        //$("#subSpecialityCtrl").kendoComboBox({
                        //    dataTextField: "SpecialityDesc",
                        //    dataValueField: "SpecialityId",
                        //    placeholder: "No Selecttion",
                        //    dataSource: {
                        //        data: result.SpecialityWitness
                        //    }
                        //});
                        //var subSpecialityCtrl = $('#subSpecialityCtrl').data("kendoComboBox");
                        //if ((subSpecialityCtrl !== undefined) && (subSpecialityCtrl !== null)) {
                        //    subSpecialityCtrl.select(function (dataItem) {
                        //        return dataItem.SpecialityId === $scope.ExpertWitnessInfo.SpecialityId;
                        //        });
                        //}
                        $("#DesiganationCtrl").kendoComboBox({
                            dataTextField: "ProfessionalDesiganation",
                            dataValueField: "ProfessionalDesiganationID",
                            placeholder: $scope.Labels.placeholder,
                            dataSource: {
                                transport: {
                                    read: {
                                        url: GetProfessionaldesignationAPI,
                                        data: {
                                            envId: envid,
                                        },
                                        dataType: 'json',
                                        cache: false,

                                    }
                                },
                            }
                        });
                        var DesiganationCtrl = $('#DesiganationCtrl').data("kendoComboBox");
                        if ((DesiganationCtrl !== undefined) && (DesiganationCtrl !== null)) {
                            DesiganationCtrl.select(function (dataItem) {
                                return dataItem.ProfessionalDesiganationID === $scope.ExpertWitnessInfo.ProfessionalDesignationID;
                            });
                        }
                        $("#specialityCtrl").kendoComboBox({
                            dataTextField: "SpecialityDesc",
                            dataValueField: "SpecialityId",
                            placeholder: $scope.Labels.placeholder,
                            dataSource: {
                                data: result.SpecialityWitness
                            }
                        });
                        $('#specialityCtrl').data("kendoComboBox").list.width("auto");
                        var specialityCtrl = $('#specialityCtrl').data("kendoComboBox");
                        if ((specialityCtrl !== undefined) && (specialityCtrl !== null)) {
                            specialityCtrl.select(function (dataItem) {
                                return dataItem.SpecialityId === $scope.ExpertWitnessInfo.SpecialityId;
                            });
                        }

                        specialityCtrl.bind('change', $scope.specialityCtrlComboBoxOnSelect);
                        $scope.specialityCtrlComboBoxOnSelect();
                        //  specialityCtrl.bind('select', $scope.specialityCtrlComboBoxOnSelect);
                        $("#certificateCtrl").kendoComboBox({
                            dataTextField: "CertificateDesc",
                            dataValueField: "CertificateId",
                            placeholder: $scope.Labels.placeholder,
                            dataSource: {
                                data: result.Certificate
                            }
                        });

                        var certificateCtrl = $('#certificateCtrl').data("kendoComboBox");
                        if ((certificateCtrl !== undefined) && (certificateCtrl !== null)) {
                            certificateCtrl.select(function (dataItem) {
                                return dataItem.CertificateId === $scope.ExpertWitnessInfo.CertificateId;
                            });
                        }
                        $("#FromDate").kendoDatePicker({
                            disableDates: function (date) {
                                return (date && date.getTime() > (new Date()).getTime());

                            },
                            format: "MM/dd/yyyy"

                        });
                        $("#ToDate").kendoDatePicker({
                            disableDates: function (date) {
                                return (date && date.getTime() > (new Date()).getTime());
                            },
                            format: "MM/dd/yyyy",
                        });
                        if ($scope.multi != "Y")
                            bindstateMultiSelectControl(result.State);

                        $scope.matterclaimGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Claim Grid Export', 'matterclaimGrid'));

                        //     $scope.matterclaimGridOptions.dataSource = $scope.loadclaimGrid;
                        // $timeout(function () {
                        $scope.setDataSource(false, "");
                        // }, 100);
                        $scope.MelissaAutoComplete();

                        $scope.matterclaimGridOptions.columns = [
          {
              field: "ClaimNo",
              title: $scope.Labels.CalimNoLbl,
              attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
          },
            {
                field: "MatterId",
                title: $scope.Labels.MatteridLbl,
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
            },
            {
                field: "Relationship",
                title: $scope.Labels.relationshiplbl
            }
            ,
            {
                field: "CaseStyle",
                title: $scope.Labels.CaseStylelbl
            }
            ,
            {
                field: "DefenseAttorney",
                title: $scope.Labels.DefenseAttorney
            },
            {
                field: "MAGRep",
                title: $scope.Labels.magrepLbl
            }
                        ];







                    },
                    error: function (result) {
                    }
                });
            },
            error: function (result) {
            }
        });
    }
    $scope.callgetwitness();
    $scope.showeditpanel = function () {
        $scope.formvisivle = true;
        $scope.notformvisivle = false;
        $scope.hdr = $scope.Labels.editexperthdr;
        $scope.desc = $scope.Labels.adddetailshdr;
        //  $scope.callgetwitness();
    }

    $scope.setDataSource = function (flag, matterclaim) {
        if (flag) {
            $scope.MatterclaimDetails.push(matterclaim);
        }
        $scope.matterGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Claim Grid Export', 'MatterGrid'));
        $scope.matterGridOptions.columns = [
             {
                 field: "ClaimNo",
                 title: $scope.Labels.CalimNoLbl,
                 attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
             },
               {
                   field: "MatterId",
                   title: $scope.Labels.MatteridLbl,
                   attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
               },
               {
                   field: "Relationship",
                   title: $scope.Labels.relationshiplbl
               }
               ,
               {
                   field: "CaseStyle",
                   title: $scope.Labels.CaseStylelbl
               }
               ,
               {
                   field: "DefenseAttorney",
                   title: $scope.Labels.DefenseAttorney
               },
               {
                   field: "MAGRep",
                   title: $scope.Labels.magrepLbl
               }

        ];

        $scope.loadclaimGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success($scope.MatterclaimDetails);
                }
            },
            pageSize: $scope.matterclaimGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "MatterId",

                    fields: {
                        MatterId: { type: "string" },

                    }
                }
            }
        });

        $("#matterclaimGrid").data("kendoGrid").setDataSource($scope.loadclaimGrid);
        $("#matterclaimGrid").data("kendoGrid").dataSource.sync();
        $("#matterclaimGrid").data("kendoGrid").refresh();

        $scope.loadmatterGrid = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    options.success($scope.MatterclaimDetails);
                }
            },
            pageSize: $scope.matterGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "",

                    fields: {
                        ClaimNo: { type: "string" },

                    }
                }
            }
        });
        // $timeout(function () {
        //  de
        $scope.getnoteslistview(false);
        // }, 1000);


        $("#MatterGrid").data("kendoGrid").setDataSource($scope.loadmatterGrid);
        $("#MatterGrid").data("kendoGrid").dataSource.sync();
        $("#MatterGrid").data("kendoGrid").refresh();


    }
    $('input[name=rdoSearchOption]:radio').change(function () {
        if ($(this).val() == "MatterId") {
            $scope.isdisabled = true;
            $scope.rdoSelectOptions = "ExactMatch";
        }
        else
            $scope.isdisabled = false;
        $scope.$apply();
    });
    $scope.serachLoadnoteGrid = function () {
        var date_regex = /^(0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])[- /.](19|20)\d\d+$/;

        var validator = $("#panelbarSearchCriteria").kendoValidator({
            rules: {
                fromdatevalidation: function (input) {
                    if (input.is("[name='FromDate']") && input[0].value !== '') {
                        if (input.is("[name='FromDate']") && !date_regex.test(input[0].value)) {
                            return false;
                        }

                    }
                    return true;
                },
                todatevalidation: function (input) {
                    if (input.is("[name='ToDate']") && input[0].value !== '') {
                        if (input.is("[name='ToDate']") && !date_regex.test(input[0].value)) {
                            return false;
                        }
                    }
                    return true;
                },
                fromdatevalidation1: function (input) {
                    if (input.is("[name='FromDate']") && input[0].value !== '') {
                        if (input.is("[name='FromDate']") && $scope.todate != "") {
                            var fDate = new Date($scope.fromdate);
                            var lDate = new Date($scope.todate);
                            if (fDate > lDate) {
                                return false;
                            }
                        }
                    }
                    return true;
                }


            }
        }).data("kendoValidator");
        //  var validator = $("#addWitness").kendoValidator().data("kendoValidator");
        if (validator.validate()) {

            var Textvalue;
            var matterid = 0;
            var ClaimNo = "";
            var mattername = "";
            if ($scope.fromdate == null || typeof ($scope.fromdate) == 'undefined')
                $scope.fromdate = "";

            if ($scope.todate == null || typeof ($scope.todate) == 'undefined')
                $scope.todate = "";
            $scope.loadnoteGrid1 = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        if ($scope.searchvalue == null || typeof ($scope.searchvalue) == 'undefined' || $scope.searchvalue == "") {
                            $.ajax({
                                url: GetMatterNotesAPI,
                                data: {
                                    envId: envid,
                                    expertid: expertwitnessid
                                },
                                async: false,
                                dataType: "json",
                                success: function (result) {
                                    options.success(result);
                                }
                            });
                        }
                        else {
                            $.ajax({
                                url: GetExportWitnessNoteAPI,
                                data: {
                                    iEnvId: localStorageService.get("userProfileData").EnvId,
                                    Fromadte: $scope.fromdate,
                                    ToDate: $scope.todate,
                                    SearchNote: $scope.searchvalue,
                                    SearchId: $scope.rdoSearchOption,
                                    DisplayText: $scope.rdoSelectOptions,
                                    ExptWitId: expertwitnessid
                                },
                                async: false,
                                dataType: "json",
                                success: function (result) {
                                    options.success(result);
                                }
                            });


                        }
                    }
                },
                pageSize: $scope.notesGridviewOptions.pageable.pageSize,
                schema: {
                    model: {
                        id: "NoteId",

                        fields: {
                            NotesDate: { type: "string" },
                            Author: { type: "string" },
                            claimNo: { type: "string" },
                            MatterId: { type: "number" },
                            NotesText: { type: "string" }
                        }
                    }
                }
            });
            $timeout(function () {
                $("#NoteGrid").data("kendoGrid").setDataSource($scope.loadnoteGrid1);
                $("#NoteGrid").data("kendoGrid").dataSource.sync();
                $("#NoteGrid").data("kendoGrid").refresh();

            }, 1000);

        }
    }
    $scope.open = function () {
        var mattercl = "";
        angular.forEach($scope.MatterclaimDetails, function (value, key) {
            mattercl = mattercl + value.MatterId + '~' + value.RelationshipInitial + '#';

        });

        localStorageService.add('matters', mattercl);

        $rootScope.modalInstance = $uibModal.open({
            templateUrl: matternoteURL,
            scope: $scope,
            size: 'sm'


        });
    };

    $scope.openmatterclaim = function () {
        $rootScope.modalInstance = $uibModal.open({
            templateUrl: matterlookupURL,
            scope: $scope,
            size: 'lg',
            backdrop: 'static',
            windowClass: 'mattermodel'
        });
    };

    $("#Fax").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    $("#cellphone").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    $("#Phone").kendoMaskedTextBox({
        mask: "(000) 000-0000"
    });
    //$("#Effectivedt").kendoMaskedTextBox({
    //    mask: "00/00/0000"
    //});

    $scope.adddate1 = function ($index) {

    }
    $scope.adddate = function ($index) {

        if ($scope.RateTypeDetails[$index].HourlyRate != "" && $scope.RateTypeDetails[$index].EffectiveDate == "") {

            var d = new Date();
            dd = d.getDate();
            mm = (d.getMonth() + 1);
            if (dd < 10) {
                dd = '0' + dd;
            }
            if (mm < 10) {
                mm = '0' + mm;
            }
            var strDate = mm + "/" + dd + "/" + d.getFullYear();
            $scope.RateTypeDetails[$index].EffectiveDate = strDate;
        }

    }

    $scope.matterclaimGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Claim Grid Export', 'matterclaimGrid'));
    //    $scope.matterclaimGridOptions.autoBind = false;
    $scope.matterclaimGridOptions.columns = [
          {
              field: "ClaimNo",
              title: $scope.Labels.CalimNoLbl,
              attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
          },
            {
                field: "MatterId",
                title: $scope.Labels.MatteridLbl,
                attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
            },
            {
                field: "Relationship",
                title: $scope.Labels.relationshiplbl
            }
            ,
            {
                field: "CaseStyle",
                title: $scope.Labels.CaseStylelbl
            }
            ,
            {
                field: "DefenseAttorney",
                title: $scope.Labels.DefenseAttorney
            },
            {
                field: "MAGRep",
                title: $scope.Labels.magrepLbl
            }, { command: [{ text: " ", imageClass: "k-icon k-delete", click: deletematterItem }], width: "100px" }
    ];
    function deletematterItem(e) {
        if (e)
            e.preventDefault();

        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.deleteconfimationmatter,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var matterid = dataItem.ClaimNo;
                        for (i in $scope.MatterclaimDetails) {
                            if ($scope.MatterclaimDetails[i].ClaimNo == dataItem.ClaimNo && $scope.MatterclaimDetails[i].MatterId == dataItem.MatterId) {
                                $scope.MatterclaimDetails.splice(i, 1);
                            }
                        }
                        var grid = $("#matterclaimGrid").data("kendoGrid")
                        grid.dataSource.read();


                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });

    }
    $scope.matterclaimGridOptions.dataBound = function (e) {
        //$scope.DivisionGridOptions.dataSource.pageSize($scope.DivisionGridOptions.dataSource.total());
        commonLssService.CheckGrid('LSS Matter Claim Grid Export', 'matterclaimGrid');
    };
    // $scope.matterclaimGridOptions.dataSource.read();

    function bindstateMultiSelectControl(state) {
        $("#stateitems").kendoMultiSelect({
            dataTextField: "State",
            dataValueField: "StateId",
            loadOnDemandSettings: {
                enabled: true
            }, autoBind: false,
            dataSource: state,
            virtualization: true,
            dataBound: function () {
                var items = this.ul.find("li");
                setTimeout(function () {
                    checkInputs(items);
                });
            },
            itemTemplate: "<input type='checkbox'/> #:data.State#",
            headerTemplate: "<div><input type='checkbox' id='stateHeader'><label> Select All</label></div>",
            autoClose: false,
            // value: $scope.searchSelectedValues.listFirms,
            change: function () {
                var items = this.ul.find("li");
                checkInputs(items);
            }
        });

        $('#stateHeader').click(function () {
            if ($(this).is(':checked')) {
                $('#stateitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == false)
                        $(this).trigger("click");
                });
            } else {
                $('#stateitems_listbox').find("li").each(function () {
                    if ($(this).find("input").prop("checked") == true)
                        $(this).trigger("click");
                });
            }
        });

        $('#statecontainerDiv').keydown(function (e) {
            $("#stateHeader").attr("checked", false);
        });
        $scope.ExpertWitnessInfo.LicensedStates = $scope.states;
        var divmultiselect = $("#stateitems").data("kendoMultiSelect");
        divmultiselect.value($scope.ExpertWitnessInfo.LicensedStates);
    }

    var checkInputs = function (elements) {
        elements.each(function () {
            var element = $(this);
            var input = element.children("input");

            input.prop("checked", element.hasClass("k-state-selected"));
        });
    };
    $scope.showdiv = false;
    $scope.showdivaccount = false;
    $scope.shownotesdiv = false;
    $scope.showaccountinfo = function () {
        $scope.shownotesdiv = false;
        $scope.showdivaccount = !$scope.showdivaccount;
    }
    $scope.closeshowaccount = function () {
        $scope.showdivaccount = false;
    }
    $scope.closeshowdiv = function () {
        $scope.showdiv = false;
    }
    $scope.closeshownotediv = function () {
        $scope.shownotesdiv = false;
    }
    $scope.calldegreeschool = function () {
        $scope.showdiv = !$scope.showdiv;

        $("#degreeCtrl").kendoComboBox({
            dataTextField: "DegreeDesc",
            dataValueField: "DegreeID",
            placeholder: $scope.Labels.placeholder,
            index: 0,
            dataSource: {
                transport: {
                    read: {
                        url: getAllDegreesAPI,
                        data: {
                            envId: envid,
                        },
                        dataType: 'json',
                        cache: true,

                    }
                },
            }
        });
        $('#degreeCtrl').data("kendoComboBox").list.width("auto");
        $("#schoolCtrl").kendoComboBox({
            dataTextField: "CollegeName",
            dataValueField: "CollegeID",
            placeholder: $scope.Labels.placeholder,
            index: 0,
            dataSource: {
                transport: {
                    read: {
                        url: getAllSchoolsAPI,
                        data: {
                            envId: envid,
                        },
                        dataType: 'json',
                        cache: true,

                    }
                },
            }
        });
        $('#schoolCtrl').data("kendoComboBox").list.width("auto");
    }
    function parseJSONVal(objList) {
        if (objList !== null) {
            var jsonStr = JSON.stringify(objList).replace(/\"/g, "");
            return JSON.parse(jsonStr);
        }
        else {
            return [];
        }
    }

    $scope.callnotesdiv = function () {
        $scope.shownotesdiv = !$scope.shownotesdiv;
        $scope.showdivaccount = false;
        $scope.getnoteslist(false);




    }

    $scope.getnoteslist = function (val) {
        if (val) {

            $("#notesGrid").data("kendoGrid").dataSource.read();
            $("#notesGrid").data("kendoGrid").refresh();
            $("#notesGrid").data("kendoGrid").dataSource.sync();
            return;
        }

        $scope.notesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Notes Grid Export', 'notesGrid'));
        $scope.notesGridOptions.dataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetMatterNotesAPI,
                        data: {
                            envId: envid,
                            expertid: expertwitnessid
                        },
                        async: false,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        }
                    });
                }
            },
            pageSize: $scope.notesGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "NoteId",

                    fields: {
                        NotesDate: { type: "string" },
                        Author: { type: "string" },
                        claimNo: { type: "string" },
                        MatterId: { type: "number" },
                        NotesText: { type: "string" }
                    }
                }
            },
            requestStart: notesGridProgressStartLoading,
            requestEnd: notesGridProgressStopLoading,
        });

        function notesGridProgressStopLoading() {
            $timeout(function () {
                var gridElement = $("#notesGrid");
                kendo.ui.progress(gridElement, false);
            }, 500);
        };

        function notesGridProgressStartLoading() {
            var gridElement = $("#notesGrid");
            kendo.ui.progress(gridElement, true);
        };


        $scope.notesGridOptions.columns = [
 {
     field: "NotesDate",
     title: $scope.Labels.notedate
 },
   {
       field: "Author",
       title: $scope.Labels.authorLbl
   },
   {
       field: "claimNo",
       title: $scope.Labels.CalimNoLbl,
       attributes: {
           "class": "textalignright"
       }, headerAttributes: { "class": "textalignright" }
   }
   ,
   {
       field: "MatterId",
       title: $scope.Labels.MatteridLbl,
       attributes: {
           "class": "textalignright"
       }, headerAttributes: {
           "class": "textalignright"
       }
   }
   ,
   {
       field: "NotesText",
       title: $scope.Labels.textLbl
   }, { command: [{ text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: $scope.Labels.AdminCommonLetterDelete, width: "100px" }
        ];


        function deleteItem(e) {
            if (e)
                e.preventDefault();
            var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
            bootbox.dialog({
                message: $scope.Labels.deleteconfirmmsg,
                title: "Alert",
                buttons: {
                    Yes: {
                        label: "Yes",
                        callback: function () {
                            var NoteId = dataItem.NoteId;
                            $.ajax({
                                url: deleteExpertWitnessNotesAPI,
                                data: {
                                    envId: envid,
                                    noteid: NoteId

                                },
                                async: false,
                                cache: false,
                                success: function (result) {
                                    var grid = $("#notesGrid").data("kendoGrid")
                                    grid.dataSource.read();
                                },
                                error: function (result) {
                                    result;
                                }
                            });
                        }
                    },
                    No: {
                        label: "No",
                        callback: function () {

                        }
                    }
                }
            });

        }
        $scope.notesGridOptions.toolbar = [
{
    name: "Add",
    text: "Add Notes",
    template: ' <button class="k-button" title="Add Notes" ng-click="open()"><i class="fa fa-plus-circle fa-2x fade1"></i></button>',

}
        ]


    }

    $scope.showsearchpanal = function () {
        var panelbar = $("#panelbarSearchCriteria").data("kendoPanelBar");
        panelbar.expand($("li", panelbar.element));

    }
    $scope.getnoteslistview = function (val) {
        if (val) {

            $("#NoteGrid").data("kendoGrid").dataSource.read();
            $("#NoteGrid").data("kendoGrid").refresh();
            $("#NoteGrid").data("kendoGrid").dataSource.sync();
            return;
        }
        $scope.notesGridviewOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Claim Grid Export', 'NoteGrid'));
        $scope.notesGridviewOptions.columns = [
       {
           field: "NotesDate",
           title: $scope.Labels.notedate
       },
         {
             field: "Author",
             title: $scope.Labels.authorLbl
         },
         {
             field: "claimNo",
             title: $scope.Labels.CalimNoLbl,
             attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
         }
         ,
         {
             field: "MatterId",
             title: $scope.Labels.MatteridLbl,
             attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
         }
         ,
         {
             field: "NotesText",
             title: $scope.Labels.textLbl
         }
        ];
        $scope.notesGridviewOptions.toolbar = [
            {
                name: "Add",
                text: "Add Notes",
                template: ' <button class="k-button" title="Add Notes" ng-click="open()"><i class="fa fa-plus-circle fa-2x"></i></button> <button class="k-button" title="Search" ng-click="showsearchpanal()"><i class="fa fa-search fa-2x"></i></button>',

            }
        ]
        $scope.loadnoteGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: GetMatterNotesAPI,
                        data: {
                            envId: envid,
                            expertid: expertwitnessid
                        },
                        async: false,
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        }
                    });
                }
            },
            pageSize: $scope.notesGridviewOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "NoteId",

                    fields: {
                        NotesDate: { type: "string" },
                        Author: { type: "string" },
                        claimNo: { type: "string" },
                        MatterId: { type: "number" },
                        NotesText: { type: "string" }
                    }
                }
            }
        });
        $timeout(function () {
            $("#NoteGrid").data("kendoGrid").setDataSource($scope.loadnoteGrid);
            $("#NoteGrid").data("kendoGrid").dataSource.sync();
            $("#NoteGrid").data("kendoGrid").refresh();
            var panelbar = $("#panelbarSearchCriteria").data("kendoPanelBar");
            panelbar.collapse($("li", panelbar.element));
        }, 1000);


    }

    var i = 0;
    $scope.addCollageDegree = function () {
        var schooltext = $('#schoolCtrl').data("kendoComboBox").text();
        var degreetext = $('#degreeCtrl').data("kendoComboBox").text();
        var degreevalue = $('#degreeCtrl').data("kendoComboBox").value();
        var schoolvalue = $('#schoolCtrl').data("kendoComboBox").value();
        var value = $filter('filter')($scope.SchoolDegreeDetails, {
            'DegreeID': degreevalue,
            'CollegeID': schoolvalue
        });
        if (value.length < 1) {

            $scope.SchoolDegreeDetails.push({
                'DirectoryAddressesEducationId': i,
                'DegreeDesc': degreetext,
                'CollegeName': schooltext,
                'CollegeID': schoolvalue,
                'DegreeID': degreevalue

            });
            i++;
        }
    }
    $scope.deleteCollageDegree = function (id) {
        bootbox.dialog({
            message: $scope.Labels.pairmsg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        for (i in $scope.SchoolDegreeDetails) {
                            if ($scope.SchoolDegreeDetails[i].DirectoryAddressesEducationId == id) {
                                $scope.SchoolDegreeDetails.splice(i, 1);
                            }
                        }
                        $scope.$apply();
                    }

                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });



    }
    $scope.specialityCtrlComboBoxOnSelect = function () {
        var selectedvalue = $('#specialityCtrl').data("kendoComboBox").value();
        $("#subSpecialityCtrl").kendoComboBox({
            dataTextField: "SubSpecialityDesc",
            dataValueField: "SubSpecialityId",
            placeholder: $scope.Labels.placeholder,
            dataSource: {
                transport: {
                    read: {
                        url: GetsubspecialityAPI,
                        data: {
                            envId: envid,
                            SpecialityId: selectedvalue,
                        },
                        async: false,
                        dataType: 'json',
                        cache: false,

                    }
                },
            }
        });
        $('#subSpecialityCtrl').data("kendoComboBox").list.width("auto");
        var subSpecialityCtrl = $('#subSpecialityCtrl').data("kendoComboBox");
        if ((subSpecialityCtrl !== undefined) && (subSpecialityCtrl !== null)) {
            subSpecialityCtrl.select(function (dataItem) {
                return dataItem.SubSpecialityId === $scope.ExpertWitnessInfo.SubSpecialityId;
            });
        }
    }

    $scope.countryCtrlComboBoxOnchange = function () {
        $scope.EnableVerAddressBtn();
        var selectedvalue = $('#countryCtrl').data("kendoComboBox").value();
        $("#stateCtrl").kendoComboBox({
            dataTextField: "State",
            dataValueField: "StateId",
            placeholder: $scope.Labels.placeholder,
            dataSource: {
                transport: {
                    read: {
                        url: GetStateByCountryAPI,
                        data: {
                            envId: envid,
                            CountryCode: selectedvalue,
                        },
                        async: false,
                        dataType: 'json',
                        cache: false,

                    }
                },
            }
        });
        var stateCtrl = $('#stateCtrl').data("kendoComboBox");
        if ((stateCtrl !== undefined) && (stateCtrl !== null)) {
            stateCtrl.select(function (dataItem) {
                return dataItem.StateId == $scope.ExpertWitnessInfo.StateId;;
            });
        }
    }
    //    var attorneyTypeCtrl = $('#AttorneyTypeCtrl').data("kendoComboBox");
    //if ((attorneyTypeCtrl !== undefined) && (attorneyTypeCtrl !== null)) {
    //    attorneyTypeCtrl.select(function (dataItem) {
    //        return dataItem.Id === $scope.AttorneyTypeSelectedItem;
    //});
    //attorneyTypeCtrl.bind('select', $scope.AttorneyTypeComboBoxOnSelect);

    //$("#Effectivedt").kendoDateTimePicker({
    //    value: new Date(),
    //    parseFormats: ["MM/dd/yyyy"]
    //});


    $scope.deleteExpertwitness = function () {

        bootbox.dialog({
            message: $scope.Labels.confirmdeletemsg,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: deleteExpertWitnessAPI,
                            data: {
                                envId: localStorageService.get("userProfileData").EnvId,
                                expertid: expertwitnessid,
                            },
                            dataType: "json",
                            success: function (result) {
                                window.location.href = returnFullUrl("Tools/ExpertWitness");
                                $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");

                                $scope.loadWitnessGrid();


                            },
                            error: function (result) {
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });

    }

    $scope.addExpertwitness = function () {
        $scope.showdatemsg = false;
        $scope.showratemsg = false;
        var mattercl = "";
        var DegreeSchool = "";
        var Rate = "";
        var state = "";
        var flag = "N";
        var flagForRate = "N";
        var flagfordate = "N";
        var date_regex = /^(0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])[- /.](19|20)\d\d+$/;

        angular.forEach($scope.RateTypeDetails, function (value, key) {
            if (value.HourlyRate != "") {
                flag = "Y";

            }
            if (value.EffectiveDate != "" && value.HourlyRate == "") {
                flagForRate = "Y";
                $scope.type = value.RateTypeDesc;

            }
            if ((value.EffectiveDate == "") && value.HourlyRate != "") {
                $scope.datemsg = $scope.Labels.datevalidation1 + value.RateTypeDesc;
                flagfordate = "Y";

            }
            else if ((value.EffectiveDate != "") && !date_regex.test(value.EffectiveDate)) {
                $scope.datemsg = $scope.Labels.datevalidation + value.RateTypeDesc;
                flagfordate = "Y";
            }

        });
        if (flag == "N") {
            $scope.rateval = $scope.Labels.ratevalidation1;
            $scope.showratemsg = true;
            //   return;
        }
        if (flagForRate == "Y") {
            $scope.rateval = $scope.Labels.ratevalidation + $scope.type;
            $scope.showratemsg = true;
            return;
        }

        if (flagfordate == "Y") {
            $scope.showdatemsg = true;
            //  $scope.datemsg = "ok";
            return;

        }
        //else {
        //    return true;
        //}
        //else {
        //    return true;
        //}

        var validator = $("#addWitness").kendoValidator({
            rules: {
                statevalidation: function (input) {
                    if (input.is("[name='state']") && input[0].value === "") {
                        return false;
                    }
                    return true;
                },
                specialityvalidation: function (input) {
                    if (input.is("[name='speciality']") && input[0].value === "") {
                        return false;
                    }
                    return true;
                },
                //rateDivvalidation: function (input) {
                //    if (input.is("[name='rate']")) {
                //        angular.forEach($scope.RateTypeDetails, function (value, key) {
                //            if (value.HourlyRate != "") {
                //                flag = "Y";
                //                return true;
                //            }

                //        });
                //        if (flag == "N") {
                //            $scope.rateval = $scope.Labels.ratevalidation1;
                //            $scope.showratemsg = true;
                //            return false;
                //        }
                //    }

                //    return true;
                //},

                //rateonevalidation: function (input) {
                //    if (input.is("[name='rate']")) {
                //        angular.forEach($scope.RateTypeDetails, function (value, key) {
                //            if (value.EffectiveDate != "" && value.HourlyRate == "") {
                //                flagForRate = "Y";
                //                $scope.type = value.RateTypeDesc;
                //                return;
                //            }

                //        });
                //        if (flagForRate == "Y") {
                //            $scope.rateval = $scope.Labels.ratevalidation + $scope.type;
                //            $scope.showratemsg = true;
                //            return false;
                //        }
                //        else {
                //            return true;
                //        }



                //    }
                //    //if (input.is("[name='rate']") && flagForRate == "Y") {
                //    //    return false;
                //    //}
                //    return true;
                //},

                phonevalidation: function (input) {
                    if (input.is("[name='Phone']") && input[0].value !== '') {
                        if (input.is("[name='Phone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                            return false;
                        }
                    }
                    return true;
                },
                //datevalidation: function (input) {
                //    if (input.is("[name='Effectivedt']") && input[0].value !== '') {
                //        var date_regex = /^(0[1-9]|1[012])[- /.](0[1-9]|[12][0-9]|3[01])[- /.](19|20)\d\d+$/;
                //        angular.forEach($scope.RateTypeDetails, function (value, key) {
                //            if (!date_regex.test(value.EffectiveDate) && value.EffectiveDate != "") {
                //                flagfordate = "Y";
                //                return;
                //            }

                //        });
                //        if (flagfordate == "Y") {
                //            return false;

                //        }
                //        else {
                //            return true;
                //        }
                //        //if (input.is("[name='Effectivedt']") && (!date_regex.test(input[0].value))) {
                //        //    return false;
                //        //}
                //    }
                //    return true;
                //},
                faxvalidation: function (input) {
                    if (input.is("[name='Fax']") && input[0].value !== '') {
                        if (input.is("[name='Fax']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                            return false;
                        }
                    }
                    return true;
                },
                cellphonevalidation: function (input) {
                    if (input.is("[name='cellphone']") && input[0].value !== '') {
                        if (input.is("[name='cellphone']") && input[0].value.replace('(', '').replace(')', '').replace(/ /g, '').replace(/-/g, '').replace(/_/g, '').length !== 10) {
                            return false;
                        }
                    }
                    return true;
                }


            }
        }).data("kendoValidator");
        //  var validator = $("#addWitness").kendoValidator().data("kendoValidator");
        if (validator.validate()) {


            if ($('#certificateCtrl').data("kendoComboBox").value() != "")
                $scope.ExpertWitnessInfo.CertificateId = $('#certificateCtrl').data("kendoComboBox").value();
            if ($('#DesiganationCtrl').data("kendoComboBox").value() != "")
                $scope.ExpertWitnessInfo.ProfessionalDesignationID = $('#DesiganationCtrl').data("kendoComboBox").value();
            if ($('#stateCtrl').data("kendoComboBox").value() != "")
                $scope.ExpertWitnessInfo.StateId = $('#stateCtrl').data("kendoComboBox").value();
            if ($('#countryCtrl').data("kendoComboBox").value() != "")
                $scope.ExpertWitnessInfo.CountryID = $('#countryCtrl').data("kendoComboBox").value();
            if ($('#specialityCtrl').data("kendoComboBox").value() != "")

                $scope.ExpertWitnessInfo.SpecialityId = $('#specialityCtrl').data("kendoComboBox").value();
            if ($('#subSpecialityCtrl').data("kendoComboBox").value() != "")
                $scope.ExpertWitnessInfo.SubSpecialityId = $('#subSpecialityCtrl').data("kendoComboBox").value();

            angular.forEach($scope.MatterclaimDetails, function (value, key) {
                //if (mattercl != "")
                //    mattercl = mattercl + '#';
                mattercl = mattercl + value.MatterId + '~' + value.RelationshipInitial + '#';

            });
            var states = $('#stateitems').data("kendoMultiSelect").value();
            angular.forEach(states, function (value, key) {
                if (value != 0)
                    state = state + value + '~';

            });
            // $("#stateitems").kendoMultiSelect
            angular.forEach($scope.SchoolDegreeDetails, function (value, key) {
                //if (DegreeSchool != "")
                //   DegreeSchool = DegreeSchool ;
                DegreeSchool = DegreeSchool + value.DegreeID + '~' + value.CollegeID + '#';

            });
            angular.forEach($scope.RateTypeDetails, function (value, key) {
                //if (Rate != "")
                //  Rate = Rate + '#';
                Rate = Rate + value.DirectoryAddressRateTypeId + '~' + value.RateTypeId + '~' + value.HourlyRate + '~' + value.EffectiveDate + '#';

            });


            $scope.ExpertWitnessInfo.MatterRelations = mattercl;
            $scope.ExpertWitnessInfo.DegreeSchool = DegreeSchool;
            $scope.ExpertWitnessInfo.Rates = Rate;
            $scope.ExpertWitnessInfo.LicensedStates = state;
            $scope.ExpertWitnessInfo.ExpertWitnessId = expertwitnessid;
            //Added by Manika

            if ($("#hdnAddressVerifiedByMelissa").val() != undefined && $("#hdnAddressVerifiedByMelissa").val() != null && $("#hdnAddressVerifiedByMelissa").val() != "" && $("#hdnAddressVerifiedByMelissa").val() == 'Y') {
                $scope.ExpertWitnessInfo.AddressVerifiedByMelissa = 'Y';
            }
            else {
                $scope.ExpertWitnessInfo.AddressVerifiedByMelissa = 'N';
            }
            var API = "";
            if (expertwitnessid == 0) {
                API = insertwitnessdataAPI
            }
            else {
                API = updateExpertDataAPI
            }

            $.ajax({
                url: API,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    expertdataInfo: angular.toJson($scope.ExpertWitnessInfo)

                },
                dataType: "json",
                success: function (result) {
                    //$scope.ExteperWitnessInfo = angular.copy(result);

                    if (flagforadd == 'true') {
                        showLssNotification("", $scope.Labels.successfullymsg);
                        $(".vwpanel").removeClass("slideInLeft").addClass("slideOutLeft");
                    }
                    else {
                        $scope.formvisivle = false;
                        $scope.notformvisivle = true;
                        $scope.multi = "Y";
                        $scope.callgetwitness();
                    }
                    //window.location.href = returnFullUrl("Tools/ExpertWittness");
                    //if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                    //    $scope.$apply();
                    //}
                },
                error: function (result) {
                }
            });


        }
    }

    var isAddressServiceEnabled = commonLssService.IsAddressVerificationEnabled();
    (isAddressServiceEnabled === true) ? $('.addr-validate').show() : $('.addr-validate').hide();

}]);